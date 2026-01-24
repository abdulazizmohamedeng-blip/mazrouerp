const SmartFoamInvoice = ({ onBack }) => {
    const [invoiceItems, setInvoiceItems] = React.useState([]);
    const [quickCode, setQuickCode] = React.useState('');
    const [customer, setCustomer] = React.useState({ name: '', phone: '' });
    const [invoiceDetails, setInvoiceDetails] = React.useState({
        number: 'INV-' + Date.now().toString().slice(-6),
        date: new Date().toISOString().split('T')[0],
        discount: 0,
        tax: 0
    });
    const [foamMaster, setFoamMaster] = React.useState([]);

    React.useEffect(() => {
        const loadFoamMaster = async () => {
            try {
                const response = await fetch('/api/foam-types');
                const data = await response.json();
                setFoamMaster(data);
            } catch (err) {
                console.error('Error fetching foam master data:', err);
            }
        };
        loadFoamMaster();
    }, []);

    const parseCode = (code) => {
        // [TYPE]-[DENSITY]-[L]-[W]-[T]
        // Example: HR-32-2-1-0.12
        const parts = code.toUpperCase().split('-');
        if (parts.length !== 5) return null;

        const [type, density, l, w, t] = parts;
        const foamType = foamMaster.find(f => f.code === type && parseFloat(f.density) === parseFloat(density));

        if (!foamType) return null;

        const length = parseFloat(l);
        const width = parseFloat(w);
        const thickness = parseFloat(t);
        const volume = length * width * thickness;
        const sheetPrice = volume * foamType.price_per_m3;

        return {
            id: Date.now(),
            code: code,
            name: foamType.name,
            density: foamType.density,
            dimensions: `${l} × ${w} × ${t}`,
            volume: volume.toFixed(4),
            pricePerM3: foamType.price_per_m3,
            sheetPrice: Math.round(sheetPrice),
            quantity: 1
        };
    };

    const handleQuickInput = (e) => {
        if (e.key === 'Enter') {
            const newItem = parseCode(quickCode);
            if (newItem) {
                setInvoiceItems([...invoiceItems, newItem]);
                setQuickCode('');
            } else {
                alert('كود غير صالح أو نوع أسفنج غير موجود بكثافة محددة');
            }
        }
    };

    const removeItem = (id) => {
        setInvoiceItems(invoiceItems.filter(item => item.id !== id));
    };

    const calculateSubtotal = () => {
        return invoiceItems.reduce((sum, item) => sum + (item.sheetPrice * item.quantity), 0);
    };

    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        const discountVal = (subtotal * (invoiceDetails.discount / 100)) || 0;
        const taxVal = (subtotal * (invoiceDetails.tax / 100)) || 0;
        return subtotal - discountVal + taxVal;
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 invoice-container printable">
                {/* Header */}
                <div className="flex justify-between items-start mb-10">
                    <div className="flex items-center gap-4 text-right">
                        {onBack && (
                            <button onClick={onBack} className="no-print p-2 hover:bg-gray-100 rounded-lg ml-4">
                                <i data-lucide="arrow-right"></i>
                            </button>
                        )}
                        <div>
                            <h1 className="text-3xl font-black text-blue-900 mb-2">أبو مـزروع</h1>
                            <p className="text-gray-500">لتجارة وتصنيع الأسفنج</p>
                        </div>
                    </div>
                    <div className="text-left border-r-4 border-blue-600 pr-4">
                        <h2 className="text-xl font-bold text-gray-800">فاتورة مبيعات ذكية</h2>
                        <p className="text-sm text-gray-500">#{invoiceDetails.number}</p>
                        <p className="text-sm text-gray-500">{invoiceDetails.date}</p>
                    </div>
                </div>

                {/* Customer Data */}
                <div className="grid grid-cols-2 gap-8 mb-8 no-print">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-right">اسم العميل</label>
                        <input
                            type="text"
                            value={customer.name}
                            onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                            className="w-full p-2 border border-gray-200 rounded-lg text-right"
                            placeholder="أدخل اسم العميل"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-right">رقم الهاتف</label>
                        <input
                            type="text"
                            value={customer.phone}
                            onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                            className="w-full p-2 border border-gray-200 rounded-lg text-right"
                            placeholder="01xxxxxxxxx"
                        />
                    </div>
                </div>

                <div className="customer-info-print hidden print:block mb-8 border-b pb-4">
                    <div className="flex justify-between">
                        <p><strong>العميل:</strong> {customer.name || 'عامل نقدي'}</p>
                        <p><strong>رقم الهاتف:</strong> {customer.phone || '---'}</p>
                    </div>
                </div>

                {/* Quick Input */}
                <div className="mb-6 no-print">
                    <div className="relative">
                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-blue-500">
                            <i data-lucide="zap"></i>
                        </span>
                        <input
                            type="text"
                            value={quickCode}
                            onChange={(e) => setQuickCode(e.target.value)}
                            onKeyDown={handleQuickInput}
                            className="w-full p-4 pr-10 border-2 border-blue-100 rounded-xl focus:border-blue-500 focus:outline-none text-right bg-blue-50 font-mono text-lg"
                            placeholder="أدخل الكود الذكي هنا (مثال: HR-32-2-1-0.10) ثم اضغط Enter"
                        />
                    </div>
                    <p className="mt-2 text-xs text-gray-400 text-right">تركيبة الكود: [النوع]-[الكثافة]-[الطول]-[العرض]-[السمك]</p>
                </div>

                {/* Items Table */}
                <div className="overflow-hidden border border-gray-100 rounded-xl mb-8">
                    <table className="w-full text-right border-collapse">
                        <thead>
                            <tr className="bg-blue-900 text-white">
                                <th className="p-3 text-sm">#</th>
                                <th className="p-3 text-sm">الصنف / الكود</th>
                                <th className="p-3 text-sm">الكثافة</th>
                                <th className="p-3 text-sm">الأبعاد (م)</th>
                                <th className="p-3 text-sm">الحجم (م³)</th>
                                <th className="p-3 text-sm">سعر م³</th>
                                <th className="p-3 text-sm">ك/سعر</th>
                                <th className="p-3 text-sm">الكمية</th>
                                <th className="p-3 text-sm">الإجمالي</th>
                                <th className="p-3 text-sm no-print"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoiceItems.length === 0 ? (
                                <tr>
                                    <td colSpan="10" className="p-10 text-center text-gray-400 italic">لا توجد أصناف في الفاتورة بعد...</td>
                                </tr>
                            ) : (
                                invoiceItems.map((item, index) => (
                                    <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                                        <td className="p-3">{index + 1}</td>
                                        <td className="p-3">
                                            <div className="font-bold">{item.name}</div>
                                            <div className="text-xs text-gray-400 font-mono">{item.code}</div>
                                        </td>
                                        <td className="p-3 font-semibold text-blue-600">{item.density}</td>
                                        <td className="p-3 text-xs">{item.dimensions}</td>
                                        <td className="p-3 font-mono">{item.volume}</td>
                                        <td className="p-3 text-sm">{item.pricePerM3.toLocaleString()}</td>
                                        <td className="p-3 font-bold">{item.sheetPrice.toLocaleString()}</td>
                                        <td className="p-3">
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => {
                                                    const newItems = [...invoiceItems];
                                                    newItems[index].quantity = parseInt(e.target.value) || 1;
                                                    setInvoiceItems(newItems);
                                                }}
                                                className="w-16 p-1 border border-transparent hover:border-gray-200 rounded text-center no-print"
                                            />
                                            <span className="hidden print:inline">{item.quantity}</span>
                                        </td>
                                        <td className="p-3 font-black text-blue-900">{(item.sheetPrice * item.quantity).toLocaleString()}</td>
                                        <td className="p-3 no-print">
                                            <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-600">
                                                <i data-lucide="trash-2"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Totals */}
                <div className="flex justify-end gap-10">
                    <div className="w-64 space-y-3">
                        <div className="flex justify-between text-gray-500">
                            <span>الإجمالي الفرعي:</span>
                            <span>{calculateSubtotal().toLocaleString()} ج.م</span>
                        </div>
                        <div className="flex justify-between items-center no-print">
                            <span className="text-gray-500">الخصم (%):</span>
                            <input
                                type="number"
                                value={invoiceDetails.discount}
                                onChange={(e) => setInvoiceDetails({ ...invoiceDetails, discount: parseFloat(e.target.value) || 0 })}
                                className="w-20 p-1 border border-gray-200 rounded text-center text-sm"
                            />
                        </div>
                        <div className="hidden print:flex justify-between text-gray-500">
                            <span>الخصم ({invoiceDetails.discount}%):</span>
                            <span>{(calculateSubtotal() * (invoiceDetails.discount / 100)).toLocaleString()} ج.م</span>
                        </div>
                        <div className="pt-3 border-t-2 border-gray-100 flex justify-between items-center text-xl">
                            <span className="font-bold text-gray-800">الإجمالي النهائي:</span>
                            <span className="font-black text-blue-700">{calculateTotal().toLocaleString()} ج.م</span>
                        </div>
                    </div>
                </div>

                {/* Signatures */}
                <div className="hidden print:grid grid-cols-2 gap-20 mt-20 text-center">
                    <div className="border-t border-dashed pt-4">توقيع المستلم</div>
                    <div className="border-t border-dashed pt-4">توقيع الحسابات / الإدارة</div>
                </div>

                {/* Action Buttons */}
                <div className="mt-10 pt-10 border-t border-gray-100 flex justify-between no-print">
                    <button
                        onClick={() => { if (confirm('هل تريد مسح الفاتورة؟')) setInvoiceItems([]); }}
                        className="flex items-center gap-2 px-6 py-3 text-red-600 hover:bg-red-50 rounded-xl transition"
                    >
                        <i data-lucide="refresh-ccw"></i>
                        بدء فاتورة جديدة
                    </button>
                    <div className="flex gap-4">
                        <button className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl transition">
                            <i data-lucide="save"></i>
                            حفظ المسودة
                        </button>
                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white hover:bg-blue-700 rounded-xl shadow-lg transition"
                        >
                            <i data-lucide="printer"></i>
                            طباعة الفاتورة (PDF)
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                @media print {
                    body { background: white !important; padding: 0 !important; }
                    .sidebar, .navbar, .no-print { display: none !important; }
                    .printable { box-shadow: none !important; border: 1px solid #eee !important; width: 100% !important; max-width: 100% !important; padding: 0 !important; }
                    main { margin: 0 !important; padding: 0 !important; }
                    .invoice-container { transform: scale(0.95); transform-origin: top right; }
                    @page { margin: 1cm; size: A4; }
                }
            `}</style>
        </div>
    );
};

window.SmartFoamInvoice = SmartFoamInvoice;
