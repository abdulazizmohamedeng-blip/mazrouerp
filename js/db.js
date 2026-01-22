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
