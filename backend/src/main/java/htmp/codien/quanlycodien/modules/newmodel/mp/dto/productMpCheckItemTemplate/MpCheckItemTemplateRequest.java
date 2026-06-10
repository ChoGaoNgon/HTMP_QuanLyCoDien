package htmp.codien.quanlycodien.modules.newmodel.mp.dto.productMpCheckItemTemplate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MpCheckItemTemplateRequest {
    String type;
    String name;
    String requestContent;
    String standard;
    Long responsibility1Id;
    Long responsibility2Id;
    Boolean isActive;
}
