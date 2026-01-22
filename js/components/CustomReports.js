const CustomReports = () => {
    const [header, setHeader] = React.useState({
        invoiceNumber: '57520',
        date: '2026-01-08',
        customerName: 'ابراهيم مزروع',
        beneficiary: 'اسامه ابراهيم'
    });

    const [items, setItems] = React.useState([
        { id: 1, name: 'زيتي', qty: 30, width: 1.2, length: 1.9, thickness: 0.065, unitPrice: 607.92 },
        { id: 2, name: 'زيتي', qty: 45, width: 1.2, length: 1.9, thickness: 0.045, unitPrice: 420.87 },
        { id: 3, name: 'زيتي', qty: 25, width: 1.2, length: 1.9, thickness: 0.038, unitPrice: 355.40 },
        { id: 4, name: 'زيتي', qty: 79, width: 1.2, length: 1.9, thickness: 0.028, unitPrice: 261.87 },
        { id: 5, name: 'زيتي', qty: 9, width: 1.2, length: 1.9, thickness: 0.098, unitPrice: 916.57 },
    ]);

    const calculateTotal = (item) => (item.qty * item.unitPrice);

    // Calculate Total Cubic Meters: Sum of (Qty * L * W * Thickness)
    const calculateTotalVolume = () => {
        return items.reduce((sum, item) => sum + (item.qty * item.length * item.width * item.thickness), 0).toFixed(2);
    };

    const addItem = () => {
        setItems([...items, { id: Date.now(), name: '', qty: 1, width: 1.2, length: 1.9, thickness: 0.05, unitPrice: 0 }]);
    };

    const updateItem = (id, field, value) => {
        setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
    };

    const removeItem = (id) => {
        setItems(items.filter(item => item.id !== id));
    };

    const grandTotal = items.reduce((sum, item) => sum + calculateTotal(item), 0);

    return (
        <div className="p-8 bg-gray-100 min-h-screen">
            {/* Toolbar */}
            <div className="mb-6 flex gap-4 no-print justify-center">
                <button onClick={() => window.print()} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700">
                    <i data-lucide="printer" className="inline-block w-5 h-5 ml-2"></i> طباعة / PDF
                </button>
                <button onClick={addItem} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700">
                    <i data-lucide="plus" className="inline-block w-5 h-5 ml-2"></i> إضافة صنف
                </button>
            </div>

            {/* Invoice Container - A4 size approx */}
            <div className="bg-white mx-auto p-4 shadow-xl border border-gray-300 print:shadow-none print:border-none print:p-0"
                style={{ width: '210mm', minHeight: '297mm', direction: 'rtl' }}>

                {/* 1. Header Section - Rounded Box */}
                <div className="border-2 border-black rounded-3xl p-4 mb-2 relative">
                    <div className="absolute top-4 left-6 text-xl font-bold bg-white px-2">
                        (ALEX)
                    </div>

                    <div className="flex justify-between items-start">
                        {/* Right Side: Data */}
                        <div className="text-right w-1/3">
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-bold whitespace-nowrap ml-2">بيان رقم</span>
                                <input
                                    value={header.invoiceNumber}
                                    onChange={e => setHeader({ ...header, invoiceNumber: e.target.value })}
                                    className="font-bold text-xl w-32 text-left bg-transparent border-b border-dashed border-gray-300 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-bold whitespace-nowrap ml-2">التاريخ</span>
                                <input
                                    value={header.date}
                                    onChange={e => setHeader({ ...header, date: e.target.value })}
                                    className="font-bold text-lg w-32 text-left bg-transparent border-b border-dashed border-gray-300 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="font-bold whitespace-nowrap ml-2">اسم العميل</span>
                                <input
                                    value={header.customerName}
                                    onChange={e => setHeader({ ...header, customerName: e.target.value })}
                                    className="font-bold text-xl w-40 text-left bg-transparent border-b border-dashed border-gray-300 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Center: Beneficiary & Sponge Box */}
                        <div className="w-1/3 flex flex-col items-center">
                            <div className="flex items-center gap-2 mb-2 w-full justify-center">
                                <span className="font-bold text-lg">لصالح</span>
                                <input
                                    value={header.beneficiary}
                                    onChange={e => setHeader({ ...header, beneficiary: e.target.value })}
                                    className="font-bold text-xl text-center w-40 bg-transparent border-b border-dashed border-gray-300 focus:outline-none"
                                />
                            </div>
                            <div className="border border-black px-12 py-1 text-xl font-bold rounded-none">
                                اسفنج
                            </div>
                        </div>

                        {/* Left Side: Empty or Logo placeholder if needed, matching image spacing */}
                        <div className="w-1/3"></div>
                    </div>
                </div>

                {/* 2. Table Section */}
                <table className="w-full border-collapse border border-black mb-2 text-center">
                    <thead>
                        <tr className="bg-white">
                            <th className="border border-black py-1 px-1 font-bold w-[5%]">م</th>
                            <th className="border border-black py-1 px-4 font-bold w-[35%]">الصنف</th>
                            <th className="border border-black py-1 px-2 font-bold w-[10%]">الكميه</th>
                            <th className="border border-black py-1 px-2 font-bold w-[10%]">العرض</th>
                            <th className="border border-black py-1 px-2 font-bold w-[10%]">الطول</th>
                            <th className="border border-black py-1 px-2 font-bold w-[10%]">السمك</th>
                            <th className="border border-black py-1 px-2 font-bold w-[10%]">سعر<br />الواحدة</th>
                            <th className="border border-black py-1 px-2 font-bold w-[15%]">اجمالي</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, index) => (
                            <tr key={item.id} className="group">
                                <td className="border border-black py-1 font-bold">{index + 1}
                                    <button onClick={() => removeItem(item.id)} className="no-print text-red-500 text-xs block mx-auto hover:font-black">x</button>
                                </td>
                                <td className="border border-black py-1 font-bold text-xl">
                                    <input
                                        value={item.name}
                                        onChange={e => updateItem(item.id, 'name', e.target.value)}
                                        className="w-full text-center font-bold text-xl bg-transparent focus:outline-none"
                                    />
                                </td>
                                <td className="border border-black py-1 font-bold text-xl text-center">
                                    <input
                                        type="number"
                                        value={item.qty}
                                        onChange={e => updateItem(item.id, 'qty', Number(e.target.value))}
                                        className="w-full text-center font-bold text-xl bg-transparent focus:outline-none"
                                    />
                                </td>
                                <td className="border border-black py-1 font-bold text-xl text-center">
                                    <input
                                        type="number" step="0.01"
                                        value={item.width}
                                        onChange={e => updateItem(item.id, 'width', Number(e.target.value))}
                                        className="w-full text-center font-bold text-xl bg-transparent focus:outline-none"
                                    />
                                </td>
                                <td className="border border-black py-1 font-bold text-xl text-center">
                                    <input
                                        type="number" step="0.01"
                                        value={item.length}
                                        onChange={e => updateItem(item.id, 'length', Number(e.target.value))}
                                        className="w-full text-center font-bold text-xl bg-transparent focus:outline-none"
                                    />
                                </td>
                                <td className="border border-black py-1 font-bold text-xl text-center">
                                    <input
                                        type="number" step="0.001"
                                        value={item.thickness}
                                        onChange={e => updateItem(item.id, 'thickness', Number(e.target.value))}
                                        className="w-full text-center font-bold text-xl bg-transparent focus:outline-none"
                                    />
                                </td>
                                <td className="border border-black py-1 font-bold text-xl text-center">
                                    <input
                                        type="number" step="0.01"
                                        value={item.unitPrice}
                                        onChange={e => updateItem(item.id, 'unitPrice', Number(e.target.value))}
                                        className="w-full text-center font-bold text-xl bg-transparent focus:outline-none"
                                    />
                                </td>
                                <td className="border border-black py-1 font-bold text-xl">
                                    {calculateTotal(item).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* 3. Footer Section - Rounded Box */}
                <div className="border border-black rounded-xl overflow-hidden flex divide-x divide-x-reverse divide-black">
                    {/* Item Count */}
                    <div className="flex w-1/4">
                        <div className="bg-white w-1/2 text-center py-2 font-bold text-lg border-l border-black">عدد الاصناف</div>
                        <div className="bg-white w-1/2 text-center py-2 font-bold text-xl">{items.length}</div>
                    </div>

                    {/* Net Total */}
                    <div className="flex w-2/4">
                        <div className="bg-white w-1/3 text-center py-2 font-bold text-lg border-l border-black">صافي الفاتورة</div>
                        <div className="bg-white w-2/3 text-center py-2 font-bold text-2xl">{grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>

                    {/* Empty third block to maintain structure or could be used for notes if needed, 
                         but image shows "Whole Cubic Meters" below, so maybe this row is just simple.
                         Actually, looking closely at image, "Number of Items" is right, "Net Total" is center-ish.
                         Let's Stick to the image layout:
                         [ Net Total Value  |  Net Total Label ] ... [ Value | Item Count Label ]
                         Wait, the image has:
                             [ 74998.51 | صافي الفاتورة ]   [ 5 | عدد الاصناف ]
                         It looks like a single row container.
                      */}
                </div>

                {/* 4. Bottom Footer - Total Volume */}
                <div className="mt-2 flex justify-end items-center px-4">
                    <div className="font-bold text-2xl ml-4">{calculateTotalVolume()}</div>
                    <div className="font-bold text-lg">مجمل الامتار المكعبة</div>
                </div>

            </div>

            <style>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 0;
                    }
                    body {
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                        background: white;
                    }
                    .no-print {
                        display: none !important;
                    }
                    input {
                        border: none !important;
                        background: transparent !important;
                    }
                }
            `}</style>
        </div>
    );
};

window.CustomReports = CustomReports;
