package htmp.codien.quanlycodien.modules.report.planDowntime.service;

import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import htmp.codien.quanlycodien.infrastructure.context.SheetContext;
import htmp.codien.quanlycodien.modules.report.common.helper.ReportExcelHelper;
import htmp.codien.quanlycodien.modules.report.planDowntime.dto.MachineDowntimeWrapper;

@Service
public class ProductionPlanDowntimeServiceImpl
        implements ProductionPlanDowntimeService {

    private static final String PLAN_SHEET_NAME = "KH_TODAY 1";
    private static final int START_ROW = 7;

    private static final String[] REPORT_HEADERS = {
            "Số máy",
            "Tổng thời gian dừng"
    };

    @Override
    public void exportMachineDowntimeReportToExcel(
            MultipartFile file,
            OutputStream os) throws Exception {

        try (
                InputStream is = file.getInputStream();
                Workbook inputWorkbook = WorkbookFactory.create(is);
                Workbook outputWorkbook = new XSSFWorkbook()) {

            Sheet planSheet = inputWorkbook.getSheet(PLAN_SHEET_NAME);
            if (planSheet == null) {
                throw new RuntimeException("Không tìm thấy sheet: " + PLAN_SHEET_NAME);
            }

            Sheet reportSheet = outputWorkbook.createSheet("Downtime Report");
            Row header = reportSheet.createRow(0);
            for (int i = 0; i < REPORT_HEADERS.length; i++) {
                header.createCell(i).setCellValue(REPORT_HEADERS[i]);
            }

            SheetContext ctx = ReportExcelHelper.buildContext("B", "E", "Y", "BO");

            Map<String, List<MachineDowntimeWrapper>> downtimeData = processDowntimeData(planSheet, ctx);

            int reportRowIndex = 1;

            for (Map.Entry<String, List<MachineDowntimeWrapper>> entry : downtimeData.entrySet()) {
                String machineCode = entry.getKey();
                List<MachineDowntimeWrapper> machineDowntimes = entry.getValue();

                double totalDurationHour = 0d;
                double totalChangeMoldMinutes = 0d;
                Set<String> countedMoldCodes = new HashSet<>();

                for (MachineDowntimeWrapper wrapper : machineDowntimes) {
                    String moldCode = wrapper.getMoldCode() == null ? "" : wrapper.getMoldCode().trim();
                    if (countedMoldCodes.add(moldCode)) {
                        totalDurationHour += wrapper.getDurationHour() == null ? 0d : wrapper.getDurationHour();
                        totalChangeMoldMinutes += wrapper.getTotalChangeMoldMinutes() == null ? 0d
                                : wrapper.getTotalChangeMoldMinutes();
                    }
                }

                if (machineCode.isBlank() || (totalDurationHour == 0d && totalChangeMoldMinutes == 0d)) {
                    continue;
                }

                double totalDowntimeMinutes = Math
                        .round((((24d - totalDurationHour) * 60d) - totalChangeMoldMinutes) * 100d) / 100d;

                Row reportRow = reportSheet.createRow(reportRowIndex++);
                setMachineCodeCellValue(reportRow, machineCode);
                reportRow.createCell(1).setCellValue(totalDowntimeMinutes);
            }

            for (int i = 0; i < REPORT_HEADERS.length; i++) {
                reportSheet.autoSizeColumn(i);
            }

            outputWorkbook.write(os);
        }
    }

    private Map<String, List<MachineDowntimeWrapper>> processDowntimeData(
            Sheet planSheet,
            SheetContext ctx) {

        Map<String, List<MachineDowntimeWrapper>> wrapperByMachineCode = new LinkedHashMap<>();

        for (int i = START_ROW; i <= planSheet.getLastRowNum(); i++) {
            Row row = planSheet.getRow(i);
            if (row == null) {
                continue;
            }

            String machineNumber = ReportExcelHelper.getString(row, ctx, "B");
            String moldCode = ReportExcelHelper.getString(row, ctx, "E");
            Double durationHour = ReportExcelHelper.getDouble(row, ctx, "Y");
            Double totalChangeMoldMinutes = ReportExcelHelper.getDouble(row, ctx, "BO");

            String normalizedMachineCode = normalizeMachineCode(machineNumber);
            if (normalizedMachineCode.isEmpty()) {
                continue;
            }

            MachineDowntimeWrapper wrapper = new MachineDowntimeWrapper();
            wrapper.setMachineCode(normalizedMachineCode);
            wrapper.setMoldCode(moldCode);
            wrapper.setDurationHour(durationHour);
            wrapper.setTotalChangeMoldMinutes(totalChangeMoldMinutes);

            wrapperByMachineCode
                    .computeIfAbsent(normalizedMachineCode, k -> new java.util.ArrayList<>())
                    .add(wrapper);

        }

        return wrapperByMachineCode;
    }

    private String normalizeMachineCode(String rawMachineCode) {
        if (rawMachineCode == null) {
            return "";
        }

        String value = rawMachineCode.trim();
        if (value.isEmpty()) {
            return "";
        }

        String compact = value.replace(" ", "");

        if (compact.matches("[-+]?\\d+([\\.,]\\d+)?")) {
            int dotIdx = compact.indexOf('.');
            int commaIdx = compact.indexOf(',');
            int cutIdx;

            if (dotIdx >= 0 && commaIdx >= 0) {
                cutIdx = Math.min(dotIdx, commaIdx);
            } else {
                cutIdx = Math.max(dotIdx, commaIdx);
            }

            return cutIdx >= 0 ? compact.substring(0, cutIdx) : compact;
        }

        return compact;
    }

    private void setMachineCodeCellValue(Row row, String machineCode) {
        try {
            row.createCell(0).setCellValue(Double.parseDouble(machineCode));
        } catch (NumberFormatException ex) {
            row.createCell(0).setCellValue(machineCode);
        }
    }
}
