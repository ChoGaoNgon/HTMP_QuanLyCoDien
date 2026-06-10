package htmp.codien.quanlycodien.modules.newmodel.mp.service;

import java.util.List;

import htmp.codien.quanlycodien.modules.newmodel.mp.dto.productMpCheckItemTemplate.MpCheckItemTemplateRequest;
import htmp.codien.quanlycodien.modules.newmodel.mp.dto.productMpCheckItemTemplate.MpCheckItemTemplateResponse;

public interface ProductMpCheckItemTemplateService {
    List<MpCheckItemTemplateResponse> getAll();

    void createMpCheckItemTemplate(MpCheckItemTemplateRequest request);

    void updateMpCheckItemTemplate(Long id, MpCheckItemTemplateRequest request);

    void deleteMpCheckItemTemplate(Long id);
}
