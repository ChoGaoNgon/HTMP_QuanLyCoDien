import {
    CarOutlined,
    CheckCircleOutlined,
    CheckSquareOutlined,
    CloseCircleOutlined,
    DeleteOutlined,
    DollarOutlined,
    EditOutlined,
    FileTextOutlined,
    PlusOutlined,
    SafetyOutlined,
    SearchOutlined,
    TeamOutlined,
} from '@ant-design/icons';
import {
    Button,
    Card,
    Col,
    Empty,
    Form,
    Input,
    message,
    Modal,
    Popconfirm,
    Row,
    Select,
    Space,
    Spin,
    Tabs,
    Tag,
    Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { useTheme } from '~/contexts/ThemeContext';
import departmentService from '~/modules/department/services/departmentService';
import mpTemplateService from '../services/mpTemplateService';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const MP_TYPE_OPTIONS = [
    {
        value: 'SAFETY',
        label: 'An toàn',
        color: '#ff4d4f',
        bgColor: '#fff1f0',
        icon: <SafetyOutlined />,
    },
    {
        value: 'QUALITY',
        label: 'Chất lượng',
        color: '#1890ff',
        bgColor: '#e6f7ff',
        icon: <CheckSquareOutlined />,
    },
    {
        value: 'COST',
        label: 'Chi phí',
        color: '#fa8c16',
        bgColor: '#fff7e6',
        icon: <DollarOutlined />,
    },
    {
        value: 'DELIVERY',
        label: 'Giao hàng',
        color: '#52c41a',
        bgColor: '#f6ffed',
        icon: <CarOutlined />,
    },
    {
        value: 'DOCUMENT',
        label: 'Tài liệu',
        color: '#722ed1',
        bgColor: '#f9f0ff',
        icon: <FileTextOutlined />,
    },
];

const MpTemplatePage = () => {
    const { isDark } = useTheme();
    const [templates, setTemplates] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [typeFilter, setTypeFilter] = useState(null);
    const [activeTab, setActiveTab] = useState('active');
    const [form] = Form.useForm();

    useEffect(() => {
        fetchTemplates();
        fetchDepartments();
    }, []);

    const fetchTemplates = async () => {
        setLoading(true);
        try {
            const data = await mpTemplateService.getAllMpTemplates();
            setTemplates(Array.isArray(data) ? data : []);
        } catch (error) {
            message.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const data = await departmentService.getRootDepartments();

            const allDepts = [];
            data.forEach((parent) => {
                allDepts.push({ id: parent.id, name: parent.name, code: parent.code });
                if (parent.subDepartments) {
                    parent.subDepartments.forEach((sub) => {
                        allDepts.push({
                            id: sub.id,
                            name: `${parent.name} - ${sub.name}`,
                            code: sub.code,
                        });
                    });
                }
            });
            setDepartments(allDepts);
        } catch (error) {
            message.error(error.message);
        }
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            if (editingTemplate) {
                await mpTemplateService.updateMpTemplate(editingTemplate.id, values);
                message.success('Cập nhật mẫu MP thành công');
            } else {
                await mpTemplateService.createMpTemplate(values);
                message.success('Thêm mẫu MP thành công');
            }
            setModalVisible(false);
            setEditingTemplate(null);
            form.resetFields();
            fetchTemplates();
        } catch (error) {
            if (error.errorFields) {
                message.error('Vui lòng kiểm tra lại các trường thông tin');
            } else {
                message.error(error.message);
            }
        }
    };

    const handleEdit = (record) => {
        setEditingTemplate(record);
        form.setFieldsValue({
            type: record.type,
            name: record.name,
            requestContent: record.requestContent,
            standard: record.standard,
            responsibility1Id: record.responsibility1Id,
            responsibility2Id: record.responsibility2Id,
            isActive: record.isActive,
        });
        setModalVisible(true);
    };

    const handleDelete = async (id) => {
        try {
            await mpTemplateService.deleteMpTemplate(id);
            message.success('Xóa mẫu MP thành công');
            fetchTemplates();
        } catch (error) {
            message.error(error.message);
        }
    };

    const handleAdd = () => {
        setEditingTemplate(null);
        form.resetFields();
        form.setFieldsValue({ isActive: true });
        setModalVisible(true);
    };

    const getTypeInfo = (type) => {
        return MP_TYPE_OPTIONS.find((opt) => opt.value === type) || {};
    };

    const filteredTemplates = templates.filter((item) => {
        const matchesSearch =
            !searchText ||
            item.name?.toLowerCase().includes(searchText.toLowerCase()) ||
            item.requestContent?.toLowerCase().includes(searchText.toLowerCase()) ||
            item.standard?.toLowerCase().includes(searchText.toLowerCase());
        const matchesType = !typeFilter || item.type === typeFilter;
        const matchesStatus = activeTab === 'active' ? item.isActive : !item.isActive;
        return matchesSearch && matchesType && matchesStatus;
    });

    const typeStats = MP_TYPE_OPTIONS.map((type) => ({
        ...type,
        count: templates.filter((t) => t.type === type.value && t.isActive).length,
    }));

    const renderTemplateCard = (template) => {
        const typeInfo = getTypeInfo(template.type);

        return (
            <Card
                key={template.id}
                hoverable
                className="mp-template-card h-full transition-all duration-300 flex flex-col"
                style={{
                    borderLeft: `4px solid ${typeInfo.color}`,
                }}
                bodyStyle={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '100%' }}
            >
                <div
                    className="flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                    style={{ backgroundColor: typeInfo.bgColor }}
                >
                    <span className="text-xl" style={{ color: typeInfo.color }}>
                        {typeInfo.icon}
                    </span>
                    <Text strong className="text-sm" style={{ color: typeInfo.color }}>
                        {typeInfo.label}
                    </Text>
                </div>

                <Title level={5} className="mb-3 mt-0">
                    {template.name}
                </Title>

                <div className="mb-3">
                    <Text type="secondary" className="text-xs font-medium">
                        NỘI DUNG YÊU CẦU
                    </Text>
                    <Paragraph ellipsis={{ rows: 2, expandable: true, symbol: 'xem thêm' }} className="mt-1 mb-0">
                        {template.requestContent}
                    </Paragraph>
                </div>

                <div className={`mb-4 p-3 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                    <Text type="secondary" className="text-xs font-medium">
                        TIÊU CHUẨN
                    </Text>
                    <Paragraph ellipsis={{ rows: 2, expandable: true, symbol: 'xem thêm' }} className="mt-1 mb-0">
                        {template.standard}
                    </Paragraph>
                </div>

                <div className="mb-4">
                    <Space direction="vertical" size={8} className="w-full">
                        {template.responsibility1Name && (
                            <div className="flex items-center gap-2">
                                <TeamOutlined className="text-blue-500" />
                                <Text strong className="text-xs">
                                    Trách nhiệm 1:
                                </Text>
                                <Tag color="blue">{template.responsibility1Name}</Tag>
                            </div>
                        )}
                        {template.responsibility2Name && (
                            <div className="flex items-center gap-2">
                                <TeamOutlined className="text-green-500" />
                                <Text strong className="text-xs">
                                    Trách nhiệm 2:
                                </Text>
                                <Tag color="green">{template.responsibility2Name}</Tag>
                            </div>
                        )}
                        {!template.responsibility1Name && !template.responsibility2Name && (
                            <Text type="secondary" className="text-xs italic">
                                Chưa phân công phòng ban
                            </Text>
                        )}
                    </Space>
                </div>

                <div
                    className={`flex gap-2 pt-4 mt-auto ${isDark ? 'border-t border-gray-700' : 'border-t border-gray-200'}`}
                >
                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(template)}
                        className="flex-1"
                    >
                        Chỉnh sửa
                    </Button>
                    <Popconfirm
                        title="Xác nhận xóa?"
                        description="Bạn có chắc chắn muốn xóa mẫu kiểm tra này?"
                        onConfirm={() => handleDelete(template.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                    >
                        <Button danger icon={<DeleteOutlined />}>
                            Xóa
                        </Button>
                    </Popconfirm>
                </div>
            </Card>
        );
    };

    return (
        <div className="">
            <div className="mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                    <Title level={3} className="m-0">
                        Quản lý mẫu kiểm tra MP
                    </Title>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleAdd}
                        size="large"
                        className="w-full sm:w-auto"
                    >
                        Thêm mẫu mới
                    </Button>
                </div>

                <div className="grid grid-cols-2 sm:flex sm:gap-4 gap-3 sm:overflow-x-auto pb-2 scrollbar-thin">
                    {typeStats.map((stat) => (
                        <Card
                            key={stat.value}
                            size="small"
                            hoverable
                            className="sm:min-w-[180px] cursor-pointer"
                            style={{
                                borderLeft: `3px solid ${stat.color}`,
                                backgroundColor: typeFilter === stat.value ? stat.bgColor : undefined,
                            }}
                            onClick={() => setTypeFilter(typeFilter === stat.value ? null : stat.value)}
                        >
                            <div className="flex items-center gap-2 sm:gap-3">
                                <div
                                    className="text-xl sm:text-2xl p-2 rounded-lg"
                                    style={{
                                        color: stat.color,
                                        backgroundColor: stat.bgColor,
                                    }}
                                >
                                    {stat.icon}
                                </div>
                                <div className="flex-1">
                                    <Text type="secondary" className="text-xs block">
                                        {stat.label}
                                    </Text>
                                    <p className="m-0 font-semibold">{stat.count}</p>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            <Card className="mb-6">
                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    size="large"
                    className="[&_.ant-tabs-tab]:text-xs sm:[&_.ant-tabs-tab]:text-base"
                    items={[
                        {
                            key: 'active',
                            label: (
                                <Space>
                                    <CheckCircleOutlined className="text-green-500" />
                                    <span>Đang hoạt động</span>
                                    <Tag color="success">{templates.filter((t) => t.isActive).length}</Tag>
                                </Space>
                            ),
                        },
                        {
                            key: 'inactive',
                            label: (
                                <Space>
                                    <CloseCircleOutlined className="text-red-500" />
                                    <span>Ngừng hoạt động</span>
                                    <Tag color="error">{templates.filter((t) => !t.isActive).length}</Tag>
                                </Space>
                            ),
                        },
                    ]}
                />

                <Row gutter={[16, 16]} className="mt-4">
                    <Col xs={24} sm={24} md={16}>
                        <Input
                            placeholder="Tìm kiếm theo tên, nội dung yêu cầu, tiêu chuẩn..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            size="large"
                            allowClear
                        />
                    </Col>
                    <Col xs={24} sm={24} md={8}>
                        <Select
                            placeholder="Lọc theo loại"
                            className="w-full"
                            value={typeFilter}
                            onChange={setTypeFilter}
                            size="large"
                            allowClear
                        >
                            {MP_TYPE_OPTIONS.map((opt) => (
                                <Select.Option key={opt.value} value={opt.value}>
                                    <Space>
                                        {opt.icon}
                                        <Text>{opt.label}</Text>
                                    </Space>
                                </Select.Option>
                            ))}
                        </Select>
                    </Col>
                </Row>
            </Card>

            <Spin spinning={loading}>
                {filteredTemplates.length === 0 ? (
                    <Card>
                        <Empty
                            description={
                                searchText || typeFilter
                                    ? 'Không tìm thấy mẫu kiểm tra nào'
                                    : 'Chưa có mẫu kiểm tra nào'
                            }
                        />
                    </Card>
                ) : (
                    <Row gutter={[16, 16]}>
                        {filteredTemplates.map((template) => (
                            <Col xs={24} sm={12} lg={8} xl={6} key={template.id}>
                                {renderTemplateCard(template)}
                            </Col>
                        ))}
                    </Row>
                )}
            </Spin>

            <Modal
                title={editingTemplate ? 'Chỉnh sửa mẫu MP' : 'Thêm mẫu MP mới'}
                open={modalVisible}
                onOk={handleSave}
                onCancel={() => {
                    setModalVisible(false);
                    setEditingTemplate(null);
                    form.resetFields();
                }}
                width="95%"
                style={{ maxWidth: 800 }}
                okText="Lưu"
                cancelText="Hủy"
            >
                <Form form={form} layout="vertical" autoComplete="off">
                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="type"
                                label="Loại kiểm tra"
                                rules={[{ required: true, message: 'Vui lòng chọn loại kiểm tra' }]}
                            >
                                <Select placeholder="Chọn loại kiểm tra">
                                    {MP_TYPE_OPTIONS.map((opt) => (
                                        <Select.Option key={opt.value} value={opt.value}>
                                            <Space>
                                                {opt.icon}
                                                <span>{opt.label}</span>
                                            </Space>
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="isActive"
                                label="Trạng thái"
                                rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
                            >
                                <Select placeholder="Chọn trạng thái">
                                    <Select.Option value={true}>
                                        <Tag icon={<CheckCircleOutlined />} color="success">
                                            Hoạt động
                                        </Tag>
                                    </Select.Option>
                                    <Select.Option value={false}>
                                        <Tag icon={<CloseCircleOutlined />} color="error">
                                            Ngừng hoạt động
                                        </Tag>
                                    </Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="name"
                        label="Tên yêu cầu"
                        rules={[{ required: true, message: 'Vui lòng nhập tên yêu cầu' }]}
                    >
                        <Input placeholder="Nhập tên yêu cầu kiểm tra" />
                    </Form.Item>

                    <Form.Item
                        name="requestContent"
                        label="Nội dung yêu cầu"
                        rules={[{ required: true, message: 'Vui lòng nhập nội dung yêu cầu' }]}
                    >
                        <TextArea rows={4} placeholder="Nhập mô tả chi tiết nội dung yêu cầu kiểm tra" />
                    </Form.Item>

                    <Form.Item
                        name="standard"
                        label="Tiêu chuẩn"
                        rules={[{ required: true, message: 'Vui lòng nhập tiêu chuẩn' }]}
                    >
                        <TextArea rows={3} placeholder="Nhập tiêu chuẩn đánh giá" />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item name="responsibility1Id" label="Phòng ban trách nhiệm 1">
                                <Select
                                    placeholder="Chọn phòng ban"
                                    showSearch
                                    filterOption={(input, option) =>
                                        option.children.toLowerCase().includes(input.toLowerCase())
                                    }
                                    allowClear
                                >
                                    {departments.map((dept) => (
                                        <Select.Option key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item name="responsibility2Id" label="Phòng ban trách nhiệm 2">
                                <Select
                                    placeholder="Chọn phòng ban"
                                    showSearch
                                    filterOption={(input, option) =>
                                        option.children.toLowerCase().includes(input.toLowerCase())
                                    }
                                    allowClear
                                >
                                    {departments.map((dept) => (
                                        <Select.Option key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        </div>
    );
};

export default MpTemplatePage;
