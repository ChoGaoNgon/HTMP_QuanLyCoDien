import axiosClient from '~/utils/axiosClient';

const API_URL = '/mp-check-item-templates';

class MpTemplateService {
    async getAllMpTemplates() {
        try {
            const response = await axiosClient.get(API_URL);
            return response.data.data;
        } catch (error) {
            const errorMessage = error?.response?.data?.message || error.message || 'Lỗi khi lấy danh sách mẫu MP';
            throw new Error(errorMessage);
        }
    }

    async createMpTemplate(data) {
        try {
            const response = await axiosClient.post(API_URL, data);
            return response.data;
        } catch (error) {
            const errorMessage = error?.response?.data?.message || error.message || 'Lỗi khi tạo mẫu MP';
            throw new Error(errorMessage);
        }
    }

    async updateMpTemplate(id, data) {
        try {
            const response = await axiosClient.put(`${API_URL}/${id}`, data);
            return response.data;
        } catch (error) {
            const errorMessage = error?.response?.data?.message || error.message || 'Lỗi khi cập nhật mẫu MP';
            throw new Error(errorMessage);
        }
    }

    async deleteMpTemplate(id) {
        try {
            const response = await axiosClient.delete(`${API_URL}/${id}`);
            return response.data;
        } catch (error) {
            const errorMessage = error?.response?.data?.message || error.message || 'Lỗi khi xóa mẫu MP';
            throw new Error(errorMessage);
        }
    }
}

export default new MpTemplateService();
