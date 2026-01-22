const InvoiceList = () => {
    const [invoices, setInvoices] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [showForm, setShowForm] = React.useState(false);

    const fetchInvoices = async () => {
        setLoading(true);
        const data = await window.DB.get('erp_invoices');
        setInvoices(data || []);
        setLoading(false);
    };

    React.useEffect(() => {
        fetchInvoices();
    }, []);

    if (showForm) {
        return (
            <InvoiceForm
                onSave={async (invoice) => {
                    await window.DB.createInvoice(invoice);
                    setShowForm(false);
                    fetchInvoices();
                }}
                onCancel={() => setShowForm(false)}
            />
        );
    }

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-gray-800">فواتير المبيعات</h2>
                    <p className="text-gray-500 mt-1">سجل المبيعات والفواتير الضريبية</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-primary hover:bg-blue-800 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                >
                    <span className="text-xl">+</span> فاتورة جديدة
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-right">
                    <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                        <tr>
                            <th className="p-4 font-semibold">رقم الفاتورة</th>
                            <th className="p-4 font-semibold">التاريخ</th>
                            <th className="p-4 font-semibold">العميل</th>
                            <th className="p-4 font-semibold">الإجمالي</th>
                            <th className="p-4 font-semibold">المدفوع</th>
                            <th className="p-4 font-semibold">الحالة</th>
                            <th className="p-4 font-semibold">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {invoices.map(inv => (
                            <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                                <td className="p-4 font-medium text-gray-900">#{inv.invoice_number}</td>
                                <td className="p-4 text-gray-600">{new Date(inv.date).toLocaleDateString('ar-EG')}</td>
                                <td className="p-4">{inv.customer_name || 'عميل نقدي'}</td>
                                <td className="p-4 font-bold text-gray-900">{inv.total_amount.toLocaleString()} ج.م</td>
                                <td className="p-4 text-green-600">{inv.paid_amount.toLocaleString()}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold
                                        ${inv.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}
                                    `}>
                                        {inv.status === 'paid' ? 'خالص' : 'آجل'}
                                    </span>
                                </td>
                                <td className="p-4 text-blue-600 hover:text-blue-800 cursor-pointer">
                                    <i data-lucide="printer" className="w-5 h-5"></i>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

window.InvoiceList = InvoiceList;
