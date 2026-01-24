const fs = require('fs');

const components = {
    Sidebar: `        const Sidebar = ({ activeTab, onTabChange }) => {
            const menuItems = [
                { id: 'dashboard', label: 'لوحة التحكم', icon: 'LayoutDashboard' },
                { id: 'treasury', label: 'الخزينة (الدرج)', icon: 'Banknote' },
                { id: 'vehicles', label: 'حسابات السيارات', icon: 'Truck' },
                { id: 'products', label: 'إدارة المنتجات', icon: 'Package' },
                { id: 'foam_master', label: 'بيانات الأسفنج', icon: 'Database' },
                { id: 'smart_invoice', label: 'فاتورة أسفنج ذكية', icon: 'Zap' },
                { id: 'invoices', label: 'الفواتير والمبيعات', icon: 'FileText' },
                { id: 'inventory', label: 'المخزن', icon: 'Warehouse' },
                { id: 'customers', label: 'العملاء', icon: 'Users' },
                { id: 'custom_reports', label: 'تقارير مخصصة', icon: 'FileBarChart' },
                { id: 'settings', label: 'الإعدادات', icon: 'Settings' },
            ];

            return (
                <div className={\`
                    fixed right-0 top-0 h-full bg-white shadow-xl z-50 transition-all duration-300 ease-in-out border-l border-gray-100
                    \${activeTab === 'print_view' ? 'hidden' : ''}
                \`} style={{ width: '280px' }}>
                    <div className="p-6 border-b border-gray-100 flex items-center justify-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                            <Icon name="layout-dashboard" />
                        </div>
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-800 to-blue-600">
                            أبو مزروع
                        </h1>
                    </div>

                    <nav className="p-4 space-y-2">
                        {menuItems.map(item => (
                            <button
                                key={item.id}
                                onClick={() => onTabChange(item.id)}
                                className={\`
                                    w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group
                                    \${activeTab === item.id
                                        ? 'bg-primary text-white shadow-lg shadow-blue-200 transform scale-[1.02]'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-primary'
                                    }
                                \`}
                            >
                                <Icon name={item.icon} />
                                <span className="font-medium text-base">{item.label}</span>
                                {activeTab === item.id && (
                                    <div className="mr-auto w-1.5 h-1.5 rounded-full bg-white/50"></div>
                                )}
                            </button>
                        ))}
                    </nav>

                    <div className="absolute bottom-0 w-full p-6 border-t border-gray-100 bg-gray-50">
                        <div className="flex items-center gap-3 text-gray-500 hover:text-red-500 cursor-pointer transition-colors group">
                            <Icon name="log-out" />
                            <span className="font-medium group-hover:translate-x-1 transition-transform">تسجيل خروج</span>
                        </div>
                    </div>
                </div>
            );
        };`,

    ProductForm: `        const ProductForm = ({ initialData, onSave, onCancel }) => {
            const [formData, setFormData] = React.useState(initialData || {
                name: '',
                type: 'foam',
                density: '',
                length: '',
                width: '',
                thickness: '',
                price_per_unit: '',
                stock_quantity: '',
                alert_limit: 5
            });

            const handleChange = (e) => {
                const { name, value } = e.target;
                setFormData(prev => ({ ...prev, [name]: value }));
            };

            const handleSubmit = (e) => {
                e.preventDefault();
                const submitData = {
                    ...formData,
                    density: Number(formData.density),
                    length: Number(formData.length),
                    width: Number(formData.width),
                    thickness: Number(formData.thickness),
                    price_per_unit: Number(formData.price_per_unit),
                    stock_quantity: Number(formData.stock_quantity),
                    alert_limit: Number(formData.alert_limit),
                    volume_m3: (formData.type === 'foam')
                        ? (Number(formData.length) * Number(formData.width) * Number(formData.thickness)) / 1000000
                        : 0
                };
                onSave(submitData);
            };

            return (
                <div className="p-8 max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-2xl font-bold text-gray-800">
                            {initialData ? 'تعديل منتج' : 'إضافة منتج جديد'}
                        </h2>
                        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
                            إلغاء
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">اسم المنتج</label>
                                <input
                                    required
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    placeholder="مثال: لوح أسفنج كثافة 33 ارتفاع 10 سم"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">النوع</label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="foam">أسفنج (Foam)</option>
                                    <option value="fiber">فايبر (Fiber)</option>
                                    <option value="fabric">قماش</option>
                                    <option value="springs">سوست</option>
                                    <option value="accessory">أدوات تنجيد</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">سعر البيع (للوحدة)</label>
                                <input
                                    required
                                    type="number"
                                    name="price_per_unit"
                                    value={formData.price_per_unit}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            {formData.type === 'foam' && (
                                <div className="col-span-2 grid grid-cols-1 md:grid-cols-4 gap-4 bg-blue-50 p-4 rounded-lg border border-blue-100">
                                    <div className="md:col-span-4 mb-2">
                                        <h3 className="text-blue-800 font-semibold text-sm">مواصفات الأسفنج</h3>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">الكثافة</label>
                                        <input type="number" name="density" value={formData.density} onChange={handleChange} className="w-full px-3 py-2 border border-blue-200 rounded" placeholder="33" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">الطول (سم)</label>
                                        <input type="number" name="length" value={formData.length} onChange={handleChange} className="w-full px-3 py-2 border border-blue-200 rounded" placeholder="200" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">العرض (سم)</label>
                                        <input type="number" name="width" value={formData.width} onChange={handleChange} className="w-full px-3 py-2 border border-blue-200 rounded" placeholder="120" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">السمك (سم)</label>
                                        <input type="number" name="thickness" value={formData.thickness} onChange={handleChange} className="w-full px-3 py-2 border border-blue-200 rounded" placeholder="10" />
                                    </div>
                                    <div className="md:col-span-4 mt-2 text-left rtl:text-right text-xs text-blue-600">
                                        * الحجم بالمتر المكعب سيتم حسابه تلقائياً: {((formData.length * formData.width * formData.thickness) / 1000000).toFixed(4)} م³
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">الكمية بالمخزن</label>
                                <input
                                    required
                                    type="number"
                                    name="stock_quantity"
                                    value={formData.stock_quantity}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                                />
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end gap-4">
                            <button type="button" onClick={onCancel} className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">إلغاء</button>
                            <button type="submit" className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-800 transition-colors shadow-md">حفظ المنتج</button>
                        </div>
                    </form>
                </div>
            );
        };`,

    ProductList: `        const ProductList = () => {
            const [products, setProducts] = React.useState([]);
            const [loading, setLoading] = React.useState(true);
            const [showForm, setShowForm] = React.useState(false);
            const [editingProduct, setEditingProduct] = React.useState(null);

            const fetchProducts = async () => {
                setLoading(true);
                const data = await window.DB.getProducts();
                setProducts(data);
                setLoading(false);
            };

            React.useEffect(() => {
                fetchProducts();
            }, []);

            const handleDelete = async (id) => {
                if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
                    await window.DB.deleteProduct(id);
                    fetchProducts();
                }
            };

            const handleSave = async (product) => {
                if (editingProduct) {
                    await window.DB.updateProduct(editingProduct.id, product);
                } else {
                    await window.DB.addProduct(product);
                }
                setShowForm(false);
                setEditingProduct(null);
                fetchProducts();
            };

            if (showForm) {
                return (
                    <ProductForm
                        initialData={editingProduct}
                        onSave={handleSave}
                        onCancel={() => { setShowForm(false); setEditingProduct(null); }}
                    />
                );
            }

            return (
                <div className="p-8">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h2 className="text-3xl font-bold text-gray-800">إدارة المنتجات</h2>
                            <p className="text-gray-500 mt-1">الأسفنج، القماش، ومستلزمات التنجيد</p>
                        </div>
                        <button
                            onClick={() => setShowForm(true)}
                            className="bg-primary hover:bg-blue-800 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                        >
                            <span className="text-xl">+</span> إضافة منتج جديد
                        </button>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-right">
                                <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                                    <tr>
                                        <th className="p-4 font-semibold">اسم المنتج</th>
                                        <th className="p-4 font-semibold">النوع</th>
                                        <th className="p-4 font-semibold">الأبعاد (سم)</th>
                                        <th className="p-4 font-semibold">الكثافة</th>
                                        <th className="p-4 font-semibold">السعر</th>
                                        <th className="p-4 font-semibold">المخزن</th>
                                        <th className="p-4 font-semibold">إجراءات</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {products.map(product => (
                                        <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4 font-medium text-gray-900">{product.name}</td>
                                            <td className="p-4">
                                                <span className={\`px-2 py-1 rounded-full text-xs font-semibold
                                                    \${product.type === 'foam' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}
                                                \`}>
                                                    {product.type === 'foam' ? 'أسفنج' :
                                                        product.type === 'fabric' ? 'قماش' : product.type}
                                                </span>
                                            </td>
                                            <td className="p-4 text-gray-600" dir="ltr">
                                                {product.type === 'foam' ? (
                                                    \`\${product.length} × \${product.width} × \${product.thickness}\`
                                                ) : '-'}
                                            </td>
                                            <td className="p-4 text-gray-600">{product.density || '-'}</td>
                                            <td className="p-4 font-bold text-green-600">{product.price_per_unit.toLocaleString()} ج.م</td>
                                            <td className="p-4">
                                                <span className={\`font-semibold \${product.stock_quantity < 5 ? 'text-red-500' : 'text-gray-700'}\`}>
                                                    {product.stock_quantity}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-2">
                                                    <button onClick={() => { setEditingProduct(product); setShowForm(true); }} className="p-1 text-blue-600 hover:bg-blue-50 rounded">تعديل</button>
                                                    <button onClick={() => handleDelete(product.id)} className="p-1 text-red-600 hover:bg-red-50 rounded">حذف</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {products.length === 0 && !loading && (
                                        <tr>
                                            <td colSpan="7" className="p-8 text-center text-gray-500">لا توجد منتجات مضافة حالياً</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            );
        };`,

    CustomerForm: `        const CustomerForm = ({ initialData, onSave, onCancel }) => {
            const [formData, setFormData] = React.useState(initialData || {
                code: '',
                name: '',
                phone: '',
                address: '',
                total_debt: 0
            });

            return (
                <div className="p-8 max-w-2xl mx-auto">
                    <h2 className="text-2xl font-bold mb-6">{initialData ? 'تعديل بيانات عميل' : 'إضافة عميل جديد'}</h2>
                    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="bg-white p-8 rounded-xl shadow-lg border border-gray-200 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">كود العميل</label>
                                <input type="text" value={formData.code || ''} onChange={e => setFormData({ ...formData, code: e.target.value })} className="w-full border p-2 rounded focus:ring-2 focus:ring-primary" placeholder="اختياري" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">اسم العميل</label>
                                <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full border p-2 rounded focus:ring-2 focus:ring-primary" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
                            <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="w-full border p-2 rounded focus:ring-2 focus:ring-primary" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">العنوان</label>
                            <textarea value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="w-full border p-2 rounded" rows="3"></textarea>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button type="button" onClick={onCancel} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">إلغاء</button>
                            <button type="submit" className="px-6 py-2 bg-primary text-white rounded hover:bg-blue-800">حفظ</button>
                        </div>
                    </form>
                </div>
            );
        };`,

    CustomerList: `        const CustomerList = () => {
            const [customers, setCustomers] = React.useState([]);
            const [showForm, setShowForm] = React.useState(false);
            const [editingCustomer, setEditingCustomer] = React.useState(null);
            const [searchTerm, setSearchTerm] = React.useState('');
            const [selectedCustomer, setSelectedCustomer] = React.useState(null);
            const [showPaymentModal, setShowPaymentModal] = React.useState(false);
            const [paymentAmount, setPaymentAmount] = React.useState('');
            const [modalMode, setModalMode] = React.useState('collect');
            const [globalQuickCommand, setGlobalQuickCommand] = React.useState('');
            const [globalCommandPreview, setGlobalCommandPreview] = React.useState(null);

            const fetchCustomers = async () => {
                const data = await window.DB.get('erp_customers') || [];
                setCustomers(data);
                setSelectedCustomer(prev => {
                    if (!prev) return null;
                    const updated = data.find(c => String(c.id) === String(prev.id));
                    return updated || prev;
                });
            };

            React.useEffect(() => {
                fetchCustomers();
            }, []);

            const handleSave = async (customerData) => {
                if (editingCustomer) {
                    await window.DB.updateCustomer(editingCustomer.id, customerData);
                } else {
                    await window.DB.addCustomer(customerData);
                }
                setShowForm(false);
                setEditingCustomer(null);
                fetchCustomers();
            };

            const handleDelete = async (id) => {
                if (confirm('هل أنت متأكد من حذف هذا العميل؟ لا يمكن التراجع عن هذا الإجراء.')) {
                    await window.DB.deleteCustomer(id);
                    fetchCustomers();
                }
            };

            const handleRecordPayment = async () => {
                if (!paymentAmount || Number(paymentAmount) <= 0) return;
                try {
                    let res;
                    const payload = {
                        amount: Number(paymentAmount),
                        date: new Date().toISOString().split('T')[0],
                        customer_name: selectedCustomer.name,
                        description: modalMode === 'collect'
                            ? \`تحصيل مبلغ من العميل: \${selectedCustomer.name}\`
                            : \`إضافة مديونية يدوية: \${selectedCustomer.name}\`
                    };

                    if (modalMode === 'collect') {
                        res = await window.DB.recordCustomerPayment(selectedCustomer.id, payload);
                    } else {
                        res = await window.DB.adjustCustomerDebt(selectedCustomer.id, payload);
                    }

                    if (res.error) throw new Error(res.error);

                    setPaymentAmount('');
                    setShowPaymentModal(false);
                    fetchCustomers();
                    alert('تم تسجيل العملية بنجاح');
                } catch (err) {
                    alert('خطأ في تسجيل العملية: ' + err.message);
                }
            };

            const parseGlobalQuickCommand = (cmd) => {
                const trimmed = cmd.trim();
                if (!trimmed) return null;
                const match = trimmed.match(/^(\\w+)\\s+([+\\-])(\\d+(?:\\.\\d+)?)(?:\\s+(.+))?$/);
                if (!match) return null;
                const [, code, sign, amount, desc] = match;
                const customer = customers.find(c => String(c.code).toLowerCase() === code.toLowerCase());
                if (!customer) return { error: \`العميل بالكود (\${code}) غير موجود\` };
                const isPayment = sign === '+';
                const numAmount = parseFloat(amount);
                return {
                    customer,
                    type: isPayment ? 'payment' : 'debt',
                    amount: numAmount,
                    description: desc || (isPayment ? 'تحصيل سريع' : 'دين سريع'),
                    label: \`\${isPayment ? 'تحصيل' : 'إضافة دين'} \${numAmount} ج.م للعميل: \${customer.name}\`
                };
            };

            React.useEffect(() => {
                const parsed = parseGlobalQuickCommand(globalQuickCommand);
                setGlobalCommandPreview(parsed);
            }, [globalQuickCommand, customers]);

            const executeGlobalQuickCommand = async (e) => {
                e.preventDefault();
                const parsed = parseGlobalQuickCommand(globalQuickCommand);
                if (!parsed || parsed.error) return;
                try {
                    const payload = {
                        amount: parsed.amount,
                        date: new Date().toISOString().split('T')[0],
                        customer_name: parsed.customer.name,
                        description: parsed.description
                    };
                    if (parsed.type === 'payment') {
                        await window.DB.recordCustomerPayment(parsed.customer.id, payload);
                    } else {
                        await window.DB.adjustCustomerDebt(parsed.customer.id, payload);
                    }
                    setGlobalQuickCommand('');
                    await fetchCustomers();
                    alert(\`تم التنفيذ بنجاح للعميل: \${parsed.customer.name}\`);
                } catch (err) {
                    alert('خطأ: ' + err.message);
                }
            };

            const filteredCustomers = customers.filter(c => {
                const search = searchTerm.toLowerCase();
                return (c.name && c.name.toLowerCase().includes(search)) ||
                    (c.phone && c.phone.includes(search)) ||
                    (c.code && c.code.toLowerCase().includes(search));
            });

            const totalDebts = customers.reduce((sum, c) => sum + (c.total_debt || 0), 0);

            let mainContent;
            if (showForm) {
                mainContent = <CustomerForm initialData={editingCustomer} onSave={handleSave} onCancel={() => { setShowForm(false); setEditingCustomer(null); }} />;
            } else if (selectedCustomer) {
                mainContent = <CustomerLedger customer={selectedCustomer} onBack={() => setSelectedCustomer(null)} onRecordPayment={() => setShowPaymentModal(true)} setModalMode={setModalMode} refreshCustomer={fetchCustomers} />;
            } else {
                mainContent = (
                    <div className="p-8">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-800">إدارة العملاء</h2>
                                <p className="text-gray-500 mt-1">كافة تفاصيل الحسابات والمديونيات</p>
                            </div>
                            <div className="flex gap-3">
                                <div className="bg-red-50 border border-red-100 px-6 py-2 rounded-xl text-right">
                                    <span className="block text-xs text-red-400 font-bold uppercase">إجمالي المديونيات</span>
                                    <span className="text-2xl font-black text-red-600">{(totalDebts || 0).toLocaleString()} ج.م</span>
                                </div>
                                <button onClick={() => setShowForm(true)} className="bg-primary hover:bg-blue-800 text-white px-6 py-3 rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-200 font-bold">
                                    <Icon name="user-plus" /> عميل جديد
                                </button>
                            </div>
                        </div>

                        <div className="mb-8 bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl border-2 border-indigo-200">
                            <h4 className="font-bold text-indigo-900 mb-2">أوامر سريعة ذكية</h4>
                            <p className="text-xs text-indigo-600 mb-4">اكتب [كود العميل] [+/-] [المبلغ]</p>
                            <form onSubmit={executeGlobalQuickCommand} className="space-y-3">
                                <input type="text" value={globalQuickCommand} onChange={e => setGlobalQuickCommand(e.target.value)} placeholder="مثال: 101 +500" className="w-full bg-white border-2 border-indigo-300 rounded-xl py-4 px-6 text-lg focus:border-indigo-500 outline-none" dir="ltr" />
                                {globalCommandPreview && <div className={\`p-3 rounded-lg font-bold text-sm \${globalCommandPreview.error ? 'bg-red-50 text-red-500' : 'bg-emerald-100 text-emerald-700'}\`}>{globalCommandPreview.error || globalCommandPreview.label}</div>}
                                <button type="submit" disabled={!globalCommandPreview || globalCommandPreview.error} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold disabled:bg-gray-200">تنفيذ</button>
                            </form>
                        </div>

                        <div className="relative mb-8">
                            <input type="text" placeholder="ابحث باسم العميل أو رقم الهاتف..." className="w-full bg-white border border-gray-200 rounded-2xl py-4 pr-12 outline-none shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredCustomers.map(customer => (
                                <div key={customer.id} className="group bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-800">{customer.name}</h3>
                                            <p className="text-gray-400 text-sm">{customer.phone || 'بدون هاتف'}</p>
                                        </div>
                                        <div className="flex gap-1">
                                            <button onClick={() => { setEditingCustomer(customer); setShowForm(true); }} className="p-2 text-gray-400 hover:text-blue-600"><Icon name="edit-3" /></button>
                                            <button onClick={() => handleDelete(customer.id)} className="p-2 text-gray-400 hover:text-red-500"><Icon name="trash-2" /></button>
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-4 mb-6 flex justify-between items-center">
                                        <span className="text-gray-500 text-sm font-medium">المديونية:</span>
                                        <span className={\`text-xl font-black \${customer.total_debt > 0 ? 'text-red-500' : 'text-emerald-500'}\`}>{(customer.total_debt || 0).toLocaleString()} ج.م</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button onClick={() => setSelectedCustomer(customer)} className="py-2 px-4 bg-white border rounded-xl font-bold">كشف حساب</button>
                                        <button onClick={() => { setSelectedCustomer(customer); setModalMode('collect'); setShowPaymentModal(true); }} className="py-2 px-4 bg-emerald-500 text-white rounded-xl font-bold">تحصيل</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            }

            return (
                <div className="relative">
                    {mainContent}
                    {showPaymentModal && selectedCustomer && (
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 text-right">
                            <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md p-8">
                                <h3 className="text-2xl font-bold mb-4 text-center">{modalMode === 'collect' ? 'تسجيل تحصيل' : 'إضافة مديونية'}</h3>
                                <p className="text-center mb-6">العميل: {selectedCustomer.name}</p>
                                <input type="number" className="w-full border-2 p-4 text-2xl text-center rounded-2xl mb-6 outline-none" value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)} autoFocus />
                                <button onClick={handleRecordPayment} className={\`w-full py-4 rounded-2xl text-white font-bold text-xl \${modalMode === 'collect' ? 'bg-emerald-500' : 'bg-red-500'}\`}>تأكيد</button>
                                <button onClick={() => setShowPaymentModal(false)} className="w-full mt-4 text-gray-400">إلغاء</button>
                            </div>
                        </div>
                    )}
                </div>
            );
        };`,

    CustomerLedger: `        const CustomerLedger = ({ customer, onBack, onRecordPayment, setModalMode, refreshCustomer }) => {
            const [transactions, setTransactions] = React.useState([]);
            const [loading, setLoading] = React.useState(true);
            const [editingTx, setEditingTx] = React.useState(null);
            const [editForm, setEditForm] = React.useState({ amount: '', date: '', description: '' });

            const fetchTransactions = async () => {
                setLoading(true);
                const data = await window.DB.getCustomerTransactions(customer.id);
                setTransactions(data);
                setLoading(false);
            };

            React.useEffect(() => { fetchTransactions(); }, [customer]);

            const handleDeleteTx = async (tx) => {
                if (tx.type === 'invoice') { alert('لا يمكن حذف الفواتير من هنا'); return; }
                if (confirm('هل أنت متأكد من حذف هذه العملية؟')) {
                    await window.DB.deleteTransaction(tx.id);
                    await fetchTransactions();
                    if (refreshCustomer) await refreshCustomer();
                }
            };

            const handleUpdateTx = async (e) => {
                e.preventDefault();
                await window.DB.updateTransaction(editingTx.id, {
                    amount: Number(editForm.amount),
                    date: editForm.date,
                    description: editForm.description
                });
                setEditingTx(null);
                await fetchTransactions();
                if (refreshCustomer) await refreshCustomer();
            };

            return (
                <div className="p-8">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <button onClick={onBack} className="text-blue-600 mb-2 flex items-center gap-1 font-bold">← رجوع للعملاء</button>
                            <h2 className="text-3xl font-bold">كشف حساب: {customer.name}</h2>
                            <p className="text-red-600 font-bold">الرصيد الحالي: {(customer.total_debt || 0).toLocaleString()} ج.م</p>
                        </div>
                        <div className="flex gap-4">
                            <button onClick={() => { setModalMode('collect'); onRecordPayment(); }} className="bg-emerald-500 text-white px-6 py-2 rounded-xl font-bold">تحصيل مبلغ</button>
                            <button onClick={() => { setModalMode('add'); onRecordPayment(); }} className="bg-red-500 text-white px-6 py-2 rounded-xl font-bold">إضافة مديونية</button>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full text-right">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="p-4">التاريخ</th>
                                    <th className="p-4">البيان</th>
                                    <th className="p-4">المبلغ</th>
                                    <th className="p-4">إجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map(tx => (
                                    <tr key={tx.id} className="border-b border-gray-50">
                                        <td className="p-4">{new Date(tx.date).toLocaleDateString('ar-EG')}</td>
                                        <td className="p-4">
                                            {tx.type === 'invoice' ? \`فاتورة رقم \${tx.invoice_number || tx.id}\` : tx.description}
                                        </td>
                                        <td className={\`p-4 font-bold \${tx.type === 'payment' ? 'text-emerald-600' : 'text-red-600'}\`}>
                                            {tx.type === 'payment' ? \`-\${tx.total_amount}\` : \`+\${tx.total_amount}\`} ج.م
                                        </td>
                                        <td className="p-4">
                                            {tx.type !== 'invoice' && (
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleDeleteTx(tx)} className="text-red-400 hover:text-red-600"><Icon name="trash-2" /></button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        };`,

    AlexInvoice: `        const AlexInvoice = ({ onBack }) => {
            const [header, setHeader] = React.useState({
                invoiceNumber: '57520',
                date: new Date().toISOString().split('T')[0],
                customerName: '',
                beneficiary: ''
            });

            const [items, setItems] = React.useState([
                { id: 1, name: '', qty: 1, width: 1.2, length: 1.9, thickness: 0.05, unitPrice: 0 }
            ]);

            const updateItem = (id, field, value) => {
                setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
            };

            const grandTotal = items.reduce((sum, item) => sum + (item.qty * item.unitPrice), 0);

            return (
                <div className="p-8 bg-gray-100 min-h-screen">
                    <div className="mb-6 flex gap-4 no-print justify-center">
                        <button onClick={onBack} className="bg-gray-500 text-white px-6 py-2 rounded-lg font-bold">رجعوع</button>
                        <button onClick={() => window.print()} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold">طباعة</button>
                    </div>

                    <div className="bg-white mx-auto p-12 shadow-xl" style={{ width: '210mm', minHeight: '297mm', direction: 'rtl' }}>
                        <h2 className="text-center text-2xl font-black mb-8 border-b-2 border-black pb-4">فاتورة مبيعات (Alex)</h2>
                        <div className="grid grid-cols-2 gap-8 mb-8 text-lg font-bold">
                            <div>العميل: {header.customerName}</div>
                            <div className="text-left">التاريخ: {header.date}</div>
                        </div>
                        <table className="w-full border-collapse border-2 border-black text-center">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border-2 border-black p-2">الصنف</th>
                                    <th className="border-2 border-black p-2">الكمية</th>
                                    <th className="border-2 border-black p-2">السعر</th>
                                    <th className="border-2 border-black p-2">الإجمالي</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map(item => (
                                    <tr key={item.id}>
                                        <td className="border-2 border-black p-2">{item.name}</td>
                                        <td className="border-2 border-black p-2">{item.qty}</td>
                                        <td className="border-2 border-black p-2">{item.unitPrice}</td>
                                        <td className="border-2 border-black p-2">{(item.qty * item.unitPrice).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="mt-8 text-3xl font-black text-left">الإجمالي: {grandTotal.toLocaleString()} ج.م</div>
                    </div>
                </div>
            );
        };`,

    FoamMasterData: `        const FoamMasterData = () => {
            const [foamTypes, setFoamTypes] = React.useState([]);
            const [formData, setFormData] = React.useState({
                code: '', name: '', density: '', price_per_m3: '',
                default_length: '', default_width: '', default_thickness: '', notes: ''
            });
            const [isEditing, setIsEditing] = React.useState(null);

            const loadFoamTypes = async () => {
                const response = await fetch(\`\${window.DB.API_URL}/foam-types\`);
                const data = await response.json();
                setFoamTypes(data);
            };

            React.useEffect(() => { loadFoamTypes(); }, []);

            const handleSubmit = async (e) => {
                e.preventDefault();
                const method = isEditing ? 'PATCH' : 'POST';
                const url = isEditing ? \`\${window.DB.API_URL}/foam-types/\${isEditing}\` : \`\${window.DB.API_URL}/foam-types\`;
                await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                setFormData({ code: '', name: '', density: '', price_per_m3: '' });
                setIsEditing(null);
                loadFoamTypes();
            };

            return (
                <div className="p-8">
                    <h2 className="text-3xl font-bold mb-8">بيانات الأسفنج (Foam Master)</h2>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
                        <form onSubmit={handleSubmit} className="grid grid-cols-4 gap-4">
                            <input type="text" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} placeholder="كود النوع (مثل HR)" className="border p-2 rounded" required />
                            <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="الاسم" className="border p-2 rounded" required />
                            <input type="number" value={formData.density} onChange={e => setFormData({...formData, density: e.target.value})} placeholder="الكثافة" className="border p-2 rounded" required />
                            <input type="number" value={formData.price_per_m3} onChange={e => setFormData({...formData, price_per_m3: e.target.value})} placeholder="السعر لكل متر مكعب" className="border p-2 rounded" required />
                            <button type="submit" className="bg-primary text-white p-2 rounded-xl font-bold col-span-4">{isEditing ? 'تعديل' : 'إضافة نوع جديد'}</button>
                        </form>
                    </div>
                </div>
            );
        };`,
};

let content = fs.readFileSync('index.html', 'utf8');

// Advanced block replacement
const replaceBlock = (name, newCode) => {
    // Escaping common issues by replacing the whole thing between standard markers
    const regex = new RegExp(\`const \${name} = .*?\\n        };\`, 's');
    if (regex.test(content)) {
        content = content.replace(regex, newCode);
        console.log(\`Successfully replaced \${name}\`);
    } else {
        console.warn(\`Could not find block for \${name}\`);
    }
};

Object.entries(components).forEach(([name, code]) => {
    replaceBlock(name, code);
});

// Fix potential Babel breakage markers (corrupted unicode)
content = content.replace(/[\\uFFFD\\u00A0\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F]/g, '');

fs.writeFileSync('index.html', content, 'utf8');
console.log('Complete index.html restoration finished');
