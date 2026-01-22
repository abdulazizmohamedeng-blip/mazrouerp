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
