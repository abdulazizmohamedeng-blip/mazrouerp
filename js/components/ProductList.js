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
