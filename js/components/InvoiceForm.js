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
