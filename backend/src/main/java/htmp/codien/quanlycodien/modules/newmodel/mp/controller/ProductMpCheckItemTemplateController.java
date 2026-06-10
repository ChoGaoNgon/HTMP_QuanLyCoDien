package htmp.codien.quanlycodien.modules.newmodel.mp.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import htmp.codien.quanlycodien.common.ApiResponse;
import htmp.codien.quanlycodien.common.ResponseUtil;
import htmp.codien.quanlycodien.modules.newmodel.mp.dto.productMpCheckItemTemplate.MpCheckItemTemplateRequest;
import htmp.codien.quanlycodien.modules.newmodel.mp.dto.productMpCheckItemTemplate.MpCheckItemTemplateResponse;
import htmp.codien.quanlycodien.modules.newmodel.mp.service.ProductMpCheckItemTemplateService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/mp-check-item-templates")
@RequiredArgsConstructor
public class ProductMpCheckItemTemplateController {
    private final ProductMpCheckItemTemplateService productMpCheckItemTemplateService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<MpCheckItemTemplateResponse>>> getMpCheckItemTemplates() {
        List<MpCheckItemTemplateResponse> result = productMpCheckItemTemplateService.getAll();
        return ResponseUtil.success(result, "Lấy danh sách kiểm tra MP thành công");
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> createMpCheckItemTemplate(
            @RequestBody MpCheckItemTemplateRequest request) {
        productMpCheckItemTemplateService.createMpCheckItemTemplate(request);
        return ResponseUtil.success(null, "Thêm mẫu kiểm tra MP thành công");
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> updateMpCheckItemTemplate(
            @PathVariable Long id,
            @RequestBody MpCheckItemTemplateRequest request) {
        productMpCheckItemTemplateService.updateMpCheckItemTemplate(id, request);
        return ResponseUtil.success(null, "Cập nhật kiểm tra MP thành công");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMpCheckItemTemplate(@PathVariable Long id) {
        productMpCheckItemTemplateService.deleteMpCheckItemTemplate(id);
        return ResponseUtil.success(null, "Xóa kiểm tra MP thành công");
    }
}