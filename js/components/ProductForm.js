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
