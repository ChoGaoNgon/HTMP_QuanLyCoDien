package htmp.codien.quanlycodien.modules.newmodel.mp.service;

import java.util.ArrayList;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import htmp.codien.quanlycodien.common.exception.ResourceNotFoundException;
import htmp.codien.quanlycodien.modules.department.entity.Department;
import htmp.codien.quanlycodien.modules.department.repository.DepartmentRepository;
import htmp.codien.quanlycodien.modules.newmodel.mp.dto.productMpCheckItemTemplate.MpCheckItemTemplateRequest;
import htmp.codien.quanlycodien.modules.newmodel.mp.dto.productMpCheckItemTemplate.MpCheckItemTemplateResponse;
import htmp.codien.quanlycodien.modules.newmodel.mp.entity.ProductMpCheckItemTemplate;
import htmp.codien.quanlycodien.modules.newmodel.mp.repository.ProductMpCheckItemTemplateRepository;
import htmp.codien.quanlycodien.modules.newmodel.productModel.enums.MPTypeCheck;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class ProductMpCheckItemTemplateServiceImpl implements ProductMpCheckItemTemplateService {
        private final ModelMapper modelMapper;
        private final DepartmentRepository departmentRepository;
        private final ProductMpCheckItemTemplateRepository productMpCheckItemTemplateRepository;

        @Override
        public List<MpCheckItemTemplateResponse> getAll() {
                List<ProductMpCheckItemTemplate> entities = productMpCheckItemTemplateRepository.findAll();
                List<MpCheckItemTemplateResponse> responses = new ArrayList<>();

                for (ProductMpCheckItemTemplate entity : entities) {
                        MpCheckItemTemplateResponse response = MpCheckItemTemplateResponse.builder()
                                        .id(entity.getId())
                                        .type(entity.getType() != null ? entity.getType().name() : null)
                                        .name(entity.getName())
                                        .requestContent(entity.getRequestContent())
                                        .standard(entity.getStandard())
                                        .isActive(entity.getIsActive())
                                        .responsibility1Id(entity.getResponsibility1() != null
                                                        ? entity.getResponsibility1().getId()
                                                        : null)
                                        .responsibility1Name(
                                                        entity.getResponsibility1() != null
                                                                        ? entity.getResponsibility1().getName()
                                                                        : null)
                                        .responsibility2Id(entity.getResponsibility2() != null
                                                        ? entity.getResponsibility2().getId()
                                                        : null)
                                        .responsibility2Name(
                                                        entity.getResponsibility2() != null
                                                                        ? entity.getResponsibility2().getName()
                                                                        : null)
                                        .build();
                        responses.add(response);
                }

                return responses;
        }

        @Override
        public void createMpCheckItemTemplate(MpCheckItemTemplateRequest request) {
                ProductMpCheckItemTemplate entity = new ProductMpCheckItemTemplate();

                modelMapper.map(request, entity);
                entity.setIsActive(true);

                Department responsibility1 = request.getResponsibility1Id() != null
                                ? departmentRepository.findById(request.getResponsibility1Id())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "Phòng ban với id " + request.getResponsibility1Id()
                                                                                + " không tồn tại"))
                                : null;

                Department responsibility2 = request.getResponsibility2Id() != null
                                ? departmentRepository.findById(request.getResponsibility2Id())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "Phòng ban với id " + request.getResponsibility2Id()
                                                                                + " không tồn tại"))
                                : null;

                entity.setResponsibility1(responsibility1);
                entity.setResponsibility2(responsibility2);

                productMpCheckItemTemplateRepository.save(entity);
        }

        @Override
        public void updateMpCheckItemTemplate(Long id, MpCheckItemTemplateRequest request) {
                ProductMpCheckItemTemplate entity = productMpCheckItemTemplateRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Kiểm tra MP với id " + id + " không tồn tại"));

                entity.setType(request.getType() != null ? MPTypeCheck.valueOf(request.getType()) : null);
                entity.setName(request.getName());
                entity.setRequestContent(request.getRequestContent());
                entity.setStandard(request.getStandard());
                entity.setIsActive(request.getIsActive() != null ? request.getIsActive() : entity.getIsActive());

                Department responsibility1 = request.getResponsibility1Id() != null
                                ? departmentRepository.findById(request.getResponsibility1Id())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "Phòng ban với id " + request.getResponsibility1Id()
                                                                                + " không tồn tại"))
                                : null;

                Department responsibility2 = request.getResponsibility2Id() != null
                                ? departmentRepository.findById(request.getResponsibility2Id())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "Phòng ban với id " + request.getResponsibility2Id()
                                                                                + " không tồn tại"))
                                : null;

                entity.setResponsibility1(responsibility1);
                entity.setResponsibility2(responsibility2);

                productMpCheckItemTemplateRepository.save(entity);
        }

        @Override
        public void deleteMpCheckItemTemplate(Long id) {
                ProductMpCheckItemTemplate entity = productMpCheckItemTemplateRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Kiểm tra MP với id " + id + " không tồn tại"));

                entity.setIsActive(false);
                productMpCheckItemTemplateRepository.save(entity);
        }

}
