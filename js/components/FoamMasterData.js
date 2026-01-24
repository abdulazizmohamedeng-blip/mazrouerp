const FoamMasterData = () => {
    const [foamTypes, setFoamTypes] = React.useState([]);
    const [formData, setFormData] = React.useState({
        code: '',
        name: '',
        density: '',
        price_per_m3: '',
        default_length: '',
        default_width: '',
        default_thickness: '',
        notes: ''
    });
    const [isEditing, setIsEditing] = React.useState(null);

    const loadFoamTypes = async () => {
        try {
            const response = await fetch('/api/foam-types');
            const data = await response.json();
            setFoamTypes(data);
        } catch (err) {
            console.error('Error loading foam types:', err);
        }
    };

    React.useEffect(() => {
        loadFoamTypes();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const method = isEditing ? 'PATCH' : 'POST';
        const url = isEditing
            ? `/api/foam-types/${isEditing}`
            : '/api/foam-types';

        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setFormData({
                    code: '', name: '', density: '', price_per_m3: '',
                    default_length: '', default_width: '', default_thickness: '', notes: ''
                });
                setIsEditing(null);
                loadFoamTypes();
            }
        } catch (err) {
            console.error('Error saving foam type:', err);
        }
    };

    const handleEdit = (type) => {
        setFormData(type);
        setIsEditing(type.id);
    };

    const handleDelete = async (id) => {
        if (!confirm('هل أنت متأكد من حذف هذا النوع؟')) return;
        try {
            const response = await fetch(`/api/foam-types/${id}`, { method: 'DELETE' });
            if (response.ok) loadFoamTypes();
        } catch (err) {
            console.error('Error deleting foam type:', err);
        }
    };

    return (
        <div className="p-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">بيانات أنواع الأسفنج (Foam Master Data)</h2>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-right">الكود (Code)</label>
                        <input
                            type="text"
                            value={formData.code}
                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                            className="w-full p-2 border border-gray-200 rounded-lg text-right"
                            placeholder="مثال: HR"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-right">اسم النوع</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full p-2 border border-gray-200 rounded-lg text-right"
                            placeholder="مثال: هاي رزيليانس"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-right">الكثافة (Density)</label>
                        <input
                            type="number"
                            value={formData.density}
                            onChange={(e) => setFormData({ ...formData, density: e.target.value })}
                            className="w-full p-2 border border-gray-200 rounded-lg text-right"
                            placeholder="32"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-right">سعر المتر المكعب</label>
                        <input
                            type="number"
                            value={formData.price_per_m3}
                            onChange={(e) => setFormData({ ...formData, price_per_m3: e.target.value })}
                            className="w-full p-2 border border-gray-200 rounded-lg text-right"
                            placeholder="5500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-right">الطول الافتراضي</label>
                        <input
                            type="number"
                            step="0.01"
                            value={formData.default_length}
                            onChange={(e) => setFormData({ ...formData, default_length: e.target.value })}
                            className="w-full p-2 border border-gray-200 rounded-lg text-right"
                            placeholder="2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-right">العرض الافتراضي</label>
                        <input
                            type="number"
                            step="0.01"
                            value={formData.default_width}
                            onChange={(e) => setFormData({ ...formData, default_width: e.target.value })}
                            className="w-full p-2 border border-gray-200 rounded-lg text-right"
                            placeholder="1"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 text-right">السمك الافتراضي</label>
                        <input
                            type="number"
                            step="0.01"
                            value={formData.default_thickness}
                            onChange={(e) => setFormData({ ...formData, default_thickness: e.target.value })}
                            className="w-full p-2 border border-gray-200 rounded-lg text-right"
                            placeholder="0.10"
                        />
                    </div>
                    <div className="flex items-end">
                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition"
                        >
                            {isEditing ? 'تحديث النوع' : 'إضافة نوع جديد'}
                        </button>
                    </div>
                </form>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-right">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                            <th className="p-4">الكود</th>
                            <th className="p-4">النوع</th>
                            <th className="p-4">الكثافة</th>
                            <th className="p-4">سعر م³</th>
                            <th className="p-4">الأبعاد الافتراضية</th>
                            <th className="p-4">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {foamTypes.map((type) => (
                            <tr key={type.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                                <td className="p-4 font-bold text-blue-600">{type.code}</td>
                                <td className="p-4">{type.name}</td>
                                <td className="p-4 font-semibold">{type.density}</td>
                                <td className="p-4">{type.price_per_m3.toLocaleString()} ج.م</td>
                                <td className="p-4 text-gray-500">
                                    {type.default_length} × {type.default_width} × {type.default_thickness}
                                </td>
                                <td className="p-4">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(type)}
                                            className="p-1 text-blue-500 hover:bg-blue-50 rounded"
                                        >
                                            <i data-lucide="edit-2"></i> تعديل
                                        </button>
                                        <button
                                            onClick={() => handleDelete(type.id)}
                                            className="p-1 text-red-500 hover:bg-red-50 rounded"
                                        >
                                            <i data-lucide="trash-2"></i> حذف
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

window.FoamMasterData = FoamMasterData;
