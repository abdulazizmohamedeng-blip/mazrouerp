const Sidebar = ({ activeTab, onTabChange }) => {
    const menuItems = [
        { id: 'dashboard', label: 'لوحة التحكم', icon: 'LayoutDashboard' },
        { id: 'products', label: 'إدارة المنتجات', icon: 'Package' },
        { id: 'foam_master', label: 'بيانات الأسفنج', icon: 'Database' },
        { id: 'smart_invoice', label: 'فاتورة أسفنج ذكية', icon: 'Zap' },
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
