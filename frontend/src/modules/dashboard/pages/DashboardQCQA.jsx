import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import PageHeader from '~/components/PageHeader';
import QcqaPendingInspectionPlans from '../components/QcqaPendingInspectionPlans';

const DashboardQCQA = () => {
    return (
        <>
            <PageHeader
                icon={ClipboardCheck}
                title="Tổng quan QAC"
                description="Theo dõi danh sách kế hoạch cần nhập thông tin kiểm tra mẫu"
            />
            <QcqaPendingInspectionPlans />
        </>
    );
};

export default DashboardQCQA;
