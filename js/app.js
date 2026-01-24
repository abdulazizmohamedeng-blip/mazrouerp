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
            case 'foam_master':
                return <FoamMasterData />;
            case 'smart_invoice':
                return <SmartFoamInvoice />;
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
