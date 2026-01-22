// Database Adapter using LocalStorage

const DB_KEYS = {
    PRODUCTS: 'erp_products',
    CUSTOMERS: 'erp_customers',
    INVOICES: 'erp_invoices',
    SETTINGS: 'erp_settings'
};

const DB = {
    // Helper to simulate async delay for realism
    async delay(ms = 100) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    // --- GENERIC CRUD ---
    get(collection) {
        const data = localStorage.getItem(collection);
        return data ? JSON.parse(data) : [];
    },

    save(collection, data) {
        localStorage.setItem(collection, JSON.stringify(data));
    },

    // --- PRODUCTS ---
    async getProducts() {
        await this.delay();
        return this.get(DB_KEYS.PRODUCTS);
    },

    async addProduct(product) {
        await this.delay();
        const products = this.get(DB_KEYS.PRODUCTS);
        const newProduct = {
            id: Date.now(), // Simple ID generation
            ...product,
            createdAt: new Date().toISOString()
        };
        products.push(newProduct);
        this.save(DB_KEYS.PRODUCTS, products);
        return newProduct;
    },

    async updateProduct(id, updates) {
        await this.delay();
        const products = this.get(DB_KEYS.PRODUCTS);
        const index = products.findIndex(p => p.id === id);
        if (index === -1) throw new Error('Product not found');

        products[index] = { ...products[index], ...updates };
        this.save(DB_KEYS.PRODUCTS, products);
        return products[index];
    },

    async deleteProduct(id) {
        await this.delay();
        let products = this.get(DB_KEYS.PRODUCTS);
        products = products.filter(p => p.id !== id);
        this.save(DB_KEYS.PRODUCTS, products);
    },

    // --- INVOICES & STOCK ---
    async createInvoice(invoice) {
        await this.delay();

        // 1. Save Invoice
        const invoices = this.get(DB_KEYS.INVOICES);
        invoices.push(invoice);
        this.save(DB_KEYS.INVOICES, invoices);

        // 2. Decrement Stock
        const products = this.get(DB_KEYS.PRODUCTS);

        invoice.items.forEach(item => {
            if (item.type === 'product' && item.product_id) {
                const productIndex = products.findIndex(p => p.id == item.product_id);
                if (productIndex > -1) {
                    products[productIndex].stock_quantity -= Number(item.quantity);
                }
            }
            // Logic for Custom Foam stock deduction could be added here if we were tracking raw block inventory
        });

        this.save(DB_KEYS.PRODUCTS, products);
        return invoice;
    },

    // --- SEEDING ---
    seedData() {
        if (!localStorage.getItem(DB_KEYS.PRODUCTS)) {
            const initialProducts = [
                {
                    id: 1,
                    name: 'لوح أسفنج كثافة 33',
                    type: 'foam',
                    density: 33,
                    length: 200,
                    width: 120,
                    thickness: 10,
                    volume_m3: 0.24,
                    price_per_unit: 1500,
                    stock_quantity: 50
                },
                {
                    id: 2,
                    name: 'قماش كتان فاخر',
                    type: 'fabric',
                    price_per_unit: 150,
                    stock_quantity: 200
                }
            ];
            this.save(DB_KEYS.PRODUCTS, initialProducts);
            console.log('Database seeded');
        }
    }
};

// Auto-seed on load
DB.seedData();

// Expose globally
window.DB = DB;
const Sidebar = ({ activeTab, onTabChange }) => {
    const menuItems = [
        { id: 'dashboard', label: 'لوحة التحكم', icon: 'LayoutDashboard' },
        { id: 'products', label: 'إدارة المنتجات', icon: 'Package' },
        { id: 'invoices', label: 'الفواتير والمبيعات', icon: 'FileText' },
        { id: 'inventory', label: 'المخزون', icon: 'Warehouse' },
        { id: 'customers', label: 'العملاء', icon: 'Users' },
        { id: 'settings', label: 'الإعدادات', icon: 'Settings' },
    ];

    const Icon = ({ name }) => {
        const LucideIcon = window.lucide.icons[name];
        return <LucideIcon size={20} />;
    };

    return (
        <div className="w-64 bg-white h-screen border-l border-gray-200 flex flex-col shadow-lg fixed right-0 top-0">
            <div className="p-6 border-b border-gray-100 flex items-center justify-center">
                <h1 className="text-2xl font-bold text-primary">أبو مزروع</h1>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => onTabChange(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 
                            ${activeTab === item.id
                                ? 'bg-blue-50 text-blue-700 font-semibold'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
                    >
                        <Icon name={item.icon} />
                        <span>{item.label}</span>
                    </button>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-100">
                <div className="bg-blue-900 text-white p-4 rounded-lg text-center text-sm">
                    <p className="font-bold">نسخة الويب</p>
                    <p className="opacity-80 mt-1">v1.0.0</p>
                </div>
            </div>
        </div>
    );
};

window.Sidebar = Sidebar;
const ProductForm = ({ initialData, onSave, onCancel }) => {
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

    // Auto-calculate name if foam dimensions change
    React.useEffect(() => {
        if (formData.type === 'foam' && !initialData) {
            if (formData.density && formData.thickness) {
                // Example auto-name: "لوح أسفنج كثافة 33 - 120×200×10"
                // Keeping it manual for now unless user wants strict automation
            }
        }
    }, [formData.density, formData.thickness, formData.length, formData.width]);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Convert numbers
        const submitData = {
            ...formData,
            density: Number(formData.density),
            length: Number(formData.length),
            width: Number(formData.width),
            thickness: Number(formData.thickness),
            price_per_unit: Number(formData.price_per_unit),
            stock_quantity: Number(formData.stock_quantity),
            alert_limit: Number(formData.alert_limit),
            // Calculate Volume m3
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
                    {initialData ? 'tعديل منتج' : 'إضافة منتج جديد'}
                </h2>
                <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
                    إلغاء
                </button>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Basic Info */}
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

                    {/* Foam Specifics */}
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
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                        إلغاء
                    </button>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-800 transition-colors shadow-md"
                    >
                        حفظ المنتج
                    </button>
                </div>
            </form>
        </div>
    );
};

window.ProductForm = ProductForm;
const ProductList = () => {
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
                                <th className="p-4 font-semibold">المخزون</th>
                                <th className="p-4 font-semibold">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {products.map(product => (
                                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 font-medium text-gray-900">{product.name}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold
                                            ${product.type === 'foam' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}
                                        `}>
                                            {product.type === 'foam' ? 'أسفنج' :
                                                product.type === 'fabric' ? 'قماش' : product.type}
                                        </span>
                                    </td>
                                    <td className="p-4 text-gray-600" dir="ltr">
                                        {product.type === 'foam' ? (
                                            `${product.length} × ${product.width} × ${product.thickness}`
                                        ) : '-'}
                                    </td>
                                    <td className="p-4 text-gray-600">{product.density || '-'}</td>
                                    <td className="p-4 font-bold text-green-600">{product.price_per_unit.toLocaleString()} ج.م</td>
                                    <td className="p-4">
                                        <span className={`font-semibold ${product.stock_quantity < 5 ? 'text-red-500' : 'text-gray-700'}`}>
                                            {product.stock_quantity}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => { setEditingProduct(product); setShowForm(true); }}
                                                className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                            >
                                                تعديل
                                            </button>
                                            <button
                                                onClick={() => handleDelete(product.id)}
                                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                            >
                                                حذف
                                            </button>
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
};

window.ProductList = ProductList;
const CustomerForm = ({ initialData, onSave, onCancel }) => {
    const [formData, setFormData] = React.useState(initialData || {
        id: Date.now(),
        name: '',
        phone: '',
        address: '',
        total_debt: 0
    });

    return (
        <div className="p-8 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">{initialData ? 'تعديل بيانات عميل' : 'إضافة عميل جديد'}</h2>
            <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="bg-white p-8 rounded-xl shadow-lg border border-gray-200 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اسم العميل</label>
                    <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full border p-2 rounded" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
                    <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="w-full border p-2 rounded" />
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
};

window.CustomerForm = CustomerForm;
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
const InvoiceForm = ({ onSave, onCancel }) => {
    const [products, setProducts] = React.useState([]);
    const [customers, setCustomers] = React.useState([]);
    const [header, setHeader] = React.useState({
        customer_id: '',
        customer_name: '',
        date: new Date().toISOString().split('T')[0],
        invoice_number: Date.now().toString().slice(-6),
        status: 'paid'
    });

    const [items, setItems] = React.useState([
        { id: 1, type: 'product', product_id: '', quantity: 1, unit_price: 0, total_price: 0 }
    ]);

    React.useEffect(() => {
        window.DB.getProducts().then(setProducts);
        window.DB.get('erp_customers').then(data => setCustomers(data || []));
    }, []);

    const addItem = () => {
        setItems([...items, { id: Date.now(), type: 'product', product_id: '', quantity: 1, unit_price: 0, total_price: 0 }]);
    };

    const addCustomFoamItem = () => {
        setItems([...items, {
            id: Date.now(),
            type: 'custom_foam',
            product_id: '',
            dimensions: { l: 200, w: 120, h: 10 },
            quantity: 1,
            unit_price: 0,
            total_price: 0
        }]);
    };

    const removeItem = (id) => {
        setItems(items.filter(item => item.id !== id));
    };

    const handleItemChange = (id, field, value) => {
        const newItems = items.map(item => {
            if (item.id !== id) return item;

            let updates = { [field]: value };

            // --- LOGIC FOR STANDARD PRODUCTS ---
            if (item.type === 'product') {
                if (field === 'product_id') {
                    const prod = products.find(p => p.id == value);
                    if (prod) {
                        updates.product_name = prod.name;
                        updates.unit_price = prod.price_per_unit;
                        updates.total_price = prod.price_per_unit * item.quantity;
                    }
                }
                if (field === 'quantity' || field === 'unit_price') {
                    const qty = field === 'quantity' ? Number(value) : item.quantity;
                    const price = field === 'unit_price' ? Number(value) : item.unit_price;
                    updates.total_price = qty * price;
                }
            }

            // --- LOGIC FOR CUSTOM FOAM ---
            if (item.type === 'custom_foam') {
                if (field === 'dimensions') { // value is {l, w, h}
                    updates.dimensions = { ...item.dimensions, ...value };
                    // Recalculate based on volume if needed, or just let user set price ??
                    // Let's auto-calculate volume
                    updates.volume_m3 = (updates.dimensions.l * updates.dimensions.w * updates.dimensions.h) / 1000000;
                }

                // If quantity or price changes
                const qty = field === 'quantity' ? Number(value) : item.quantity;
                const price = field === 'unit_price' ? Number(value) : item.unit_price; // Price per Piece (calculated manually or via m3)

                updates.total_price = qty * price;
            }

            return { ...item, ...updates };
        });
        setItems(newItems);
    };

    const calculateTotal = () => items.reduce((sum, item) => sum + (item.total_price || 0), 0);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            id: Date.now(),
            ...header,
            items,
            total_amount: calculateTotal(),
            paid_amount: calculateTotal()
        });
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="flex justify-between mb-6">
                <h2 className="text-2xl font-bold">فاتورة بيع جديدة</h2>
                <button onClick={onCancel} className="text-gray-500">إلغاء</button>
            </div>

            <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
                {/* Header */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 bg-gray-50 p-4 rounded-lg">
                    <div>
                        <label className="block text-sm font-semibold mb-1">رقم الفاتورة</label>
                        <input type="text" value={header.invoice_number} readOnly className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-1">العميل</label>
                        <select
                            value={header.customer_id}
                            onChange={e => {
                                const cust = customers.find(c => c.id == e.target.value);
                                setHeader({ ...header, customer_id: e.target.value, customer_name: cust ? cust.name : '' });
                            }}
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">اختار عميل...</option>
                            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-1">التاريخ</label>
                        <input
                            type="date"
                            value={header.date}
                            onChange={e => setHeader({ ...header, date: e.target.value })}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />
                    </div>
                </div>

                {/* Items Table */}
                <table className="w-full mb-6 text-right">
                    <thead className="bg-blue-50 text-blue-800 text-sm">
                        <tr>
                            <th className="p-3 w-1/12">#</th>
                            <th className="p-3 w-4/12">تفاصيل الصنف</th>
                            <th className="p-3 w-2/12">الكمية</th>
                            <th className="p-3 w-2/12">السعر (قطعة)</th>
                            <th className="p-3 w-2/12">الإجمالي</th>
                            <th className="p-3 w-1/12"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {items.map((item, index) => (
                            <tr key={item.id} className={item.type === 'custom_foam' ? 'bg-amber-50' : ''}>
                                <td className="p-3 text-center">{index + 1}</td>

                                {/* Product Selection / Details */}
                                <td className="p-3">
                                    {item.type === 'product' ? (
                                        <select
                                            value={item.product_id}
                                            onChange={(e) => handleItemChange(item.id, 'product_id', e.target.value)}
                                            className="w-full border border-gray-300 rounded px-2 py-1"
                                        >
                                            <option value="">اختر منتج...</option>
                                            {products.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <div className="flex gap-2 items-center">
                                            <span className="text-xs font-bold text-amber-600 whitespace-nowrap">قص خاص</span>
                                            <input type="number" placeholder="طول" className="w-16 p-1 border rounded text-xs"
                                                value={item.dimensions.l} onChange={e => handleItemChange(item.id, 'dimensions', { l: Number(e.target.value) })} />
                                            <span>×</span>
                                            <input type="number" placeholder="عرض" className="w-16 p-1 border rounded text-xs"
                                                value={item.dimensions.w} onChange={e => handleItemChange(item.id, 'dimensions', { w: Number(e.target.value) })} />
                                            <span>×</span>
                                            <input type="number" placeholder="سمك" className="w-16 p-1 border rounded text-xs"
                                                value={item.dimensions.h} onChange={e => handleItemChange(item.id, 'dimensions', { h: Number(e.target.value) })} />
                                        </div>
                                    )}
                                </td>

                                <td className="p-3">
                                    <input
                                        type="number"
                                        min="1"
                                        value={item.quantity}
                                        onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-2 py-1 text-center"
                                    />
                                </td>
                                <td className="p-3">
                                    <input
                                        type="number"
                                        value={item.unit_price}
                                        onChange={(e) => handleItemChange(item.id, 'unit_price', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-2 py-1 text-center"
                                    />
                                    {item.type === 'custom_foam' && (
                                        <div className="text-xs text-gray-400 mt-1 text-center">
                                            الحجم: {((item.dimensions?.l * item.dimensions?.w * item.dimensions?.h) / 1000000).toFixed(4)} م³
                                        </div>
                                    )}
                                </td>
                                <td className="p-3 font-bold text-gray-800">
                                    {item.total_price.toLocaleString()}
                                </td>
                                <td className="p-3 text-center">
                                    <button
                                        type="button"
                                        onClick={() => removeItem(item.id)}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        &times;
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="flex justify-between items-center mb-8 border-t border-gray-200 pt-4">
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={addItem}
                            className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded flex items-center gap-1 transition-colors"
                        >
                            + إضافة منتج جاهز
                        </button>
                        <button
                            type="button"
                            onClick={addCustomFoamItem}
                            className="bg-amber-50 text-amber-600 hover:bg-amber-100 px-4 py-2 rounded flex items-center gap-1 transition-colors"
                        >
                            + قص أسفنج (تفصيل)
                        </button>
                    </div>

                    <div className="text-xl font-bold text-gray-900 bg-green-50 px-6 py-3 rounded-lg border border-green-100">
                        الإجمالي النهائي: {calculateTotal().toLocaleString()} ج.م
                    </div>
                </div>

                <div className="flex justify-end gap-3">
                    <button type="button" onClick={onCancel} className="px-6 py-3 bg-gray-100 rounded-lg">إلغاء</button>
                    <button type="submit" className="px-8 py-3 bg-primary text-white rounded-lg shadow-lg hover:bg-blue-800">حفظ الفاتورة</button>
                </div>
            </form>
        </div>
    );
};

window.InvoiceForm = InvoiceForm;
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
const App = () => {
    const [activeTab, setActiveTab] = React.useState('dashboard');

    React.useEffect(() => {
        // Initialize icons
        if (window.lucide) {
            window.lucide.createIcons();
        }
    });

    const renderContent = () => {
        switch (activeTab) {
            case 'products':
                return <ProductList />;
            case 'customers':
                return <CustomerList />;
            case 'inventory':
                return <ProductList />; // Reusing Product List for now as it shows stock
            case 'settings':
                return <div className="p-8"><button onClick={() => { localStorage.clear(); location.reload(); }} className="bg-red-500 text-white px-4 py-2 rounded">حذف كافة البيانات (Reset)</button></div>;
            case 'dashboard':
            default:
                return <Dashboard />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 lg:mr-64 transition-all duration-300">
            <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
            <main className="w-full">
                <header className="bg-white h-16 border-b border-gray-200 flex items-center justify-between px-8 lg:hidden">
                    <button className="p-2 bg-gray-100 rounded-md">
                        <i data-lucide="menu"></i>
                    </button>
                    <span className="font-bold text-primary">أبو مزروع</span>
                </header>
                {renderContent()}
            </main>
        </div>
    );
};

const Dashboard = () => {
    const [stats, setStats] = React.useState({ products: 0, sales: 0, customers: 0 });

    React.useEffect(() => {
        const loadStats = async () => {
            const products = await window.DB.get('erp_products');
            const invoices = await window.DB.get('erp_invoices');
            const customers = await window.DB.get('erp_customers');

            // Calculate today's sales
            const today = new Date().toISOString().split('T')[0];
            const todaySales = (invoices || [])
                .filter(i => i.date === today)
                .reduce((sum, i) => sum + (i.total_amount || 0), 0);

            setStats({
                products: (products || []).length,
                sales: todaySales,
                customers: (customers || []).length
            });
        };
        loadStats();
    }, []);

    return (
        <div className="p-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">مرحباً بك في نظام أبو مزروع</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm mb-2">إجمالي المنتجات</h3>
                    <p className="text-3xl font-bold text-blue-600">{stats.products}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm mb-2">مبيعات اليوم</h3>
                    <p className="text-3xl font-bold text-green-600">{stats.sales.toLocaleString()} ج.م</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm mb-2">عدد العملاء</h3>
                    <p className="text-3xl font-bold text-amber-600">{stats.customers}</p>
                </div>
            </div>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
