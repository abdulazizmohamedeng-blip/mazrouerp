const CustomerList = () => {
    const [customers, setCustomers] = React.useState([]);
    const [showForm, setShowForm] = React.useState(false);
    const [editingCustomer, setEditingCustomer] = React.useState(null);

    const fetchCustomers = async () => {
        const data = await window.DB.get('erp_customers') || [];
        setCustomers(data);
    };

    React.useEffect(() => {
        fetchCustomers();
    }, []);

    const handleSave = async (customer) => {
        let current = await window.DB.get('erp_customers') || [];
        if (editingCustomer) {
            current = current.map(c => c.id === customer.id ? customer : c);
        } else {
            current.push(customer);
        }
        window.DB.save('erp_customers', current);
        setShowForm(false);
        setEditingCustomer(null);
        fetchCustomers();
    };

    if (showForm) {
        return (
            <CustomerForm
                initialData={editingCustomer}
                onSave={handleSave}
                onCancel={() => { setShowForm(false); setEditingCustomer(null); }}
            />
        );
    }

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-gray-800">العملاء</h2>
                    <p className="text-gray-500 mt-1">إدارة بيانات العملاء والمديونيات</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-primary hover:bg-blue-800 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                >
                    <span className="text-xl">+</span> عميل جديد
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {customers.map(customer => (
                    <div key={customer.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-primary font-bold text-xl">
                                {customer.name[0]}
                            </div>
                            <button onClick={() => { setEditingCustomer(customer); setShowForm(true); }} className="text-gray-400 hover:text-blue-600">
                                <i data-lucide="edit-2" className="w-4 h-4"></i>
                            </button>
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-1">{customer.name}</h3>
                        <p className="text-gray-500 text-sm mb-4"><i data-lucide="phone" className="inline w-3 h-3 ml-1"></i> {customer.phone || 'لا يوجد هاتف'}</p>

                        <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
                            <span className="text-gray-600 text-sm">إجمالي المديونية</span>
                            <span className={`font-bold ${customer.total_debt > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                {(customer.total_debt || 0).toLocaleString()} ج.م
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

window.CustomerList = CustomerList;
