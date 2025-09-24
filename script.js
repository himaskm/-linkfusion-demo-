const I18N = {
    en: { 
        editor_mode:"Editor Mode", preview_mode:"Preview", add_product:"Add New Product", add_social:"Add Social Link",
        products_section:"Products & Services", product_image_label:"Product Image", product_name_label:"Product Name",
        product_desc_label:"Product Description", product_price_label:"Price", product_whatsapp_label:"WhatsApp Number for Orders",
        save_product:"Save Product", cancel:"Cancel", add_social_title:"Add Social Link", social_platform_label:"Platform",
        social_url_label:"URL", add:"Add", name_input_ph:"Enter your name", bio_input_ph:"Write a short bio...",
        product_name_ph:"Example: Cotton T-shirt", product_desc_ph:"Short description...", product_price_ph:"Example: 50 SAR",
        product_whatsapp_ph:"966501234567", social_url_ph:"https://...",
        edit_product: "Edit Product",
        delete_product_confirm: "Are you sure you want to delete this product?",
        order_via_whatsapp: "Order via WhatsApp 💬",
        choose_image: "Choose Image",
        change_image: "Change Image",
        delete: "Delete"
    },
    ar: { 
        editor_mode:"وضع التحرير", preview_mode:"المعاينة", add_product:"إضافة منتج جديد", add_social:"إضافة رابط",
        products_section:"المنتجات والخدمات", product_image_label:"صورة المنتج", product_name_label:"اسم المنتج",
        product_desc_label:"وصف المنتج", product_price_label:"السعر", product_whatsapp_label:"رقم الواتساب للطلب",
        save_product:"حفظ المنتج", cancel:"إلغاء", add_social_title:"إضافة رابط تواصل", social_platform_label:"المنصة",
        social_url_label:"الرابط", add:"إضافة", name_input_ph:"أدخل اسمك", bio_input_ph:"اكتب نبذة عن نفسك...",
        product_name_ph:"مثال: قميص قطني", product_desc_ph:"وصف مختصر للمنتج...", product_price_ph:"مثال: 50 ريال",
        product_whatsapp_ph:"966501234567", social_url_ph:"https://...",
        edit_product: "تعديل المنتج",
        delete_product_confirm: "هل أنت متأكد من حذف هذا المنتج؟",
        order_via_whatsapp: "اطلب عبر واتساب 💬",
        choose_image: "اختر صورة",
        change_image: "تغيير الصورة",
        delete: "حذف"
    }
};

function applyI18n(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = (lang === 'ar' ? 'rtl' : 'ltr');

    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (I18N[lang][key]) {
            element.textContent = I18N[lang][key];
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
        const key = element.getAttribute('data-i18n-placeholder');
        if (I18N[lang][key]) {
            element.placeholder = I18N[lang][key];
        }
    });
}

// تطبيق LinkFusion المحدث
class LinkFusion {
    constructor() {
        this.isEditMode = false;
        this.products = [];
        this.socialLinks = [];
        this.profile = {
            name: 'اسمك هنا',
            bio: 'أضف نبذة عن نفسك...',
            avatar: null
        };
        this.currentEditingProduct = null;
        this.lang = 'ar';
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.setupEventListeners();
        const savedLang = localStorage.getItem('lf_lang') || 'ar';
        this.lang = savedLang;
        applyI18n(this.lang);
        document.getElementById('langToggle').value = this.lang;
        this.render();
    }
    
    // تحميل البيانات
    loadData() {
        const savedData = localStorage.getItem('linkFusionData');
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                this.profile = { ...this.profile, ...data.profile };
                this.products = data.products || [];
                this.socialLinks = data.socialLinks || [];
            } catch (e) {
                console.log('خطأ في تحميل البيانات:', e);
            }
        }
    }
    
    // حفظ البيانات
    saveData() {
        const data = {
            profile: this.profile,
            products: this.products,
            socialLinks: this.socialLinks
        };
        localStorage.setItem('linkFusionData', JSON.stringify(data));
    }
    
    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // أزرار التحكم
        document.getElementById('editModeBtn').addEventListener('click', () => this.setEditMode(true));
        document.getElementById('previewModeBtn').addEventListener('click', () => this.setEditMode(false));
        document.getElementById('langToggle').addEventListener('change', (e) => {
            this.lang = e.target.value;
            localStorage.setItem('lf_lang', this.lang);
            applyI18n(this.lang);
            this.render();
        });
        
        // صورة البروفايل
        document.getElementById('avatarUpload').addEventListener('change', (e) => this.handleAvatarUpload(e));
        document.getElementById('deleteAvatarBtn').addEventListener('click', () => this.deleteAvatar());
        
        // معلومات البروفايل
        document.getElementById('nameInput').addEventListener('input', (e) => {
            this.profile.name = e.target.value || I18N[this.lang].name_input_ph;
            document.getElementById('profileName').textContent = this.profile.name;
            this.saveData();
        });
        
        document.getElementById('bioInput').addEventListener('input', (e) => {
            this.profile.bio = e.target.value || I18N[this.lang].bio_input_ph;
            document.getElementById('profileBio').textContent = this.profile.bio;
            this.saveData();
        });
        
        // أزرار الإضافة
        document.getElementById('addProductBtn').addEventListener('click', () => this.openProductModal());
        document.getElementById('addSocialBtn').addEventListener('click', () => this.openSocialModal());
        
        // نموذج المنتج
        document.getElementById('productForm').addEventListener('submit', (e) => this.handleProductSubmit(e));
        document.getElementById('productImageUpload').addEventListener('change', (e) => this.handleProductImageUpload(e));
        
        // نموذج التواصل
        document.getElementById('socialForm').addEventListener('submit', (e) => this.handleSocialSubmit(e));
        
        // أزرار إغلاق النوافذ
        document.getElementById('closeProductModal').addEventListener('click', () => this.closeModal('productModal'));
        document.getElementById('closeSocialModal').addEventListener('click', () => this.closeModal('socialModal'));
        document.getElementById('cancelProductBtn').addEventListener('click', () => this.closeModal('productModal'));
        document.getElementById('cancelSocialBtn').addEventListener('click', () => this.closeModal('socialModal'));
        
        // إغلاق النافذة بالنقر خارجها
        document.getElementById('productModal').addEventListener('click', (e) => {
            if (e.target.id === 'productModal') this.closeModal('productModal');
        });
        document.getElementById('socialModal').addEventListener('click', (e) => {
            if (e.target.id === 'socialModal') this.closeModal('socialModal');
        });
    }

    setEditMode(editMode) {
        this.isEditMode = editMode;
        document.body.classList.toggle('edit-mode', editMode);
        document.getElementById('editModeBtn').classList.toggle('active', editMode);
        document.getElementById('previewModeBtn').classList.toggle('active', !editMode);
        document.getElementById('profileName').classList.toggle('hidden', editMode);
        document.getElementById('profileBio').classList.toggle('hidden', editMode);
        document.getElementById('nameInput').classList.toggle('hidden', !editMode);
        document.getElementById('bioInput').classList.toggle('hidden', !editMode);
        if (editMode) {
            document.getElementById('nameInput').value = this.profile.name;
            document.getElementById('bioInput').value = this.profile.bio;
        }
        this.renderProducts();
        this.renderSocialLinks();
    }

    handleAvatarUpload(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.profile.avatar = e.target.result;
                document.getElementById('avatarImage').src = this.profile.avatar;
                this.saveData();
            };
            reader.readAsDataURL(file);
        }
    }

    deleteAvatar() {
        this.profile.avatar = null;
        document.getElementById('avatarImage').src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='45' fill='%23667eea'/%3E%3Ctext x='50' y='50' text-anchor='middle' dy='.3em' fill='white' font-size='40' font-family='Arial'%3E👤%3C/text%3E%3C/svg%3E";
        this.saveData();
    }

    openProductModal(productId = null) {
        const modal = document.getElementById('productModal');
        const form = document.getElementById('productForm');
        const modalTitle = document.getElementById('modalTitle');
        const imagePreview = document.getElementById('productImagePreview');
        if (productId) {
            const product = this.products.find(p => p.id === productId);
            if (product) {
                this.currentEditingProduct = productId;
                modalTitle.textContent = I18N[this.lang].edit_product;
                document.getElementById('productId').value = product.id;
                document.getElementById('productName').value = product.name;
                document.getElementById('productDescription').value = product.description;
                document.getElementById('productPrice').value = product.price;
                document.getElementById('productWhatsapp').value = product.whatsapp;
                imagePreview.src = product.image || '';
                imagePreview.classList.toggle('active', !!product.image);
            }
        } else {
            this.currentEditingProduct = null;
            modalTitle.textContent = I18N[this.lang].add_product;
            form.reset();
            imagePreview.src = '';
            imagePreview.classList.remove('active');
        }
        modal.classList.add('active');
    }

    handleProductImageUpload(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const imagePreview = document.getElementById('productImagePreview');
                imagePreview.src = e.target.result;
                imagePreview.classList.add('active');
            };
            reader.readAsDataURL(file);
        }
    }

    handleProductSubmit(event) {
        event.preventDefault();
        const productData = {
            id: this.currentEditingProduct || Date.now().toString(),
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            price: document.getElementById('productPrice').value,
            whatsapp: document.getElementById('productWhatsapp').value,
            image: document.getElementById('productImagePreview').src
        };
        if (this.currentEditingProduct) {
            const index = this.products.findIndex(p => p.id === this.currentEditingProduct);
            if (index !== -1) {
                this.products[index] = productData;
            }
        } else {
            this.products.push(productData);
        }
        this.saveData();
        this.renderProducts();
        this.closeModal('productModal');
    }

    deleteProduct(productId) {
        if (confirm(I18N[this.lang].delete_product_confirm)) {
            this.products = this.products.filter(p => p.id !== productId);
            this.saveData();
            this.renderProducts();
        }
    }

    openSocialModal() {
        document.getElementById('socialModal').classList.add('active');
        document.getElementById('socialForm').reset();
    }

    handleSocialSubmit(event) {
        event.preventDefault();
        const platform = document.getElementById('socialPlatform').value;
        const url = document.getElementById('socialUrl').value;
        this.socialLinks.push({ id: Date.now().toString(), platform, url });
        this.saveData();
        this.renderSocialLinks();
        this.closeModal('socialModal');
    }

    deleteSocialLink(linkId) {
        this.socialLinks = this.socialLinks.filter(l => l.id !== linkId);
        this.saveData();
        this.renderSocialLinks();
    }

    renderProducts() {
        const grid = document.getElementById('productsGrid');
        grid.innerHTML = '';
        this.products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            const whatsappMessage = encodeURIComponent('مرحباً، أريد الاستفسار عن ' + product.name);
            const whatsappUrl = `https://wa.me/${product.whatsapp}?text=${whatsappMessage}`;
            card.innerHTML = `
                ${product.image ? `<img src="${product.image}" alt="${product.name}" class="product-image">` : '<div class="product-image"></div>'}
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    ${product.price ? `<div class="product-price">${product.price}</div>` : ''}
                    <div class="product-actions">
                        ${product.whatsapp ? `<a href="${whatsappUrl}" target="_blank" class="whatsapp-btn">${I18N[this.lang].order_via_whatsapp}</a>` : ''}
                        ${this.isEditMode ? `
                            <button class="edit-product-btn" onclick="app.openProductModal('${product.id}')">✏️</button>
                            <button class="delete-product-btn" onclick="app.deleteProduct('${product.id}')">🗑️</button>
                        ` : ''}
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    renderSocialLinks() {
        const container = document.getElementById('socialLinksContainer');
        container.innerHTML = '';
        const icons = {
            whatsapp: '📱',
            instagram: '📷',
            twitter: '🐦',
            facebook: '👤',
            linkedin: '💼',
            youtube: '📺',
            tiktok: '🎵',
            snapchat: '👻',
            telegram: '✈️',
            website: '🌐'
        };
        this.socialLinks.forEach(link => {
            const linkElement = document.createElement('a');
            linkElement.href = link.url;
            linkElement.target = '_blank';
            linkElement.className = 'social-link';
            linkElement.innerHTML = `
                <span class="platform-icon">${icons[link.platform] || '🔗'}</span>
                ${link.platform}
                ${this.isEditMode ? `<button class="delete-social" onclick="event.preventDefault(); app.deleteSocialLink('${link.id}')">×</button>` : ''}
            `;
            container.appendChild(linkElement);
        });
    }

    render() {
        document.getElementById('profileName').textContent = this.profile.name;
        document.getElementById('profileBio').textContent = this.profile.bio;
        if (this.profile.avatar) {
            document.getElementById('avatarImage').src = this.profile.avatar;
        }
        this.renderProducts();
        this.renderSocialLinks();
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }
}

const app = new LinkFusion();