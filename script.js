document.title = "العلا ستور | لوحة التحكم";

// 1. مصفوفة المنتجات (بيانات أولية)
const initialProducts = [
    { id: 1, name: "آيفون 15 برو", price: 5500, status: "available", img: "images/آيفون 15 برو.jpg" },
    { id: 2, name: "ساعة آبل SE", price: 1100, status: "available", img: "images/ساعة آبل SE.jpg" },
    { id: 3, name: "لابتوب ماك بوك إير", price: 4800, status: "available", img: "images/لابتوب ماك بوك إير.jpg" },
    { id: 4, name: "سماعات سوني WH", price: 950, status: "available", img: "images/سماعات سوني WH.jpg" },
    { id: 5, name: "جهاز آيباد آبل", price: 3200, status: "available", img: "images/جهاز-ايباد-من-شركة-ابل-800x549.jpg" },
    { id: 6, name: "بلايستيشن 5", price: 2400, status: "available", img: "images/بلايستيشن 5.jpg" },
    { id: 7, name: "شاشة سامسونج منحنية", price: 1800, status: "available", img: "images/شاشة سامسونج منحنية.jpg" },
    { id: 8, name: "ماوس جيمنج لاسلكي", price: 350, status: "available", img: "images/ماوس جيمنج لاسلكي.jpg" }
];

// تحميل البيانات من الذاكرة المحلية أو استخدام البيانات الأولية
let products = JSON.parse(localStorage.getItem('products')) || initialProducts;

// متغير لحفظ معرف المنتج المراد حذفه
let deleteId = null;

// --- دالة تشغيل الرسم البياني (تعمل فقط في الصفحة الرئيسية) ---
function initSalesChart() {
    const canvas = document.getElementById('salesChart');
    if (!canvas) return; // حماية الكود من الانهيار إذا لم يجد الكانفاس

    const ctx = canvas.getContext('2d');
    
    // تدمير النسخة القديمة إذا وجدت لتجنب تداخل الرسوم
    if (window.mySalesChart instanceof Chart) {
        window.mySalesChart.destroy();
    }

    window.mySalesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
            datasets: [{
                label: 'المبيعات (₪)',
                data: [12000, 15000, 11000, 18000, 14000, 22000],
                borderColor: '#2dd4bf', 
                tension: 0.4,
                fill: true,
                backgroundColor: 'rgba(45, 212, 191, 0.1)',
                borderWidth: 3,
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

// --- دالة عرض المنتجات في الجدول ---
function renderProducts(data = products) {
    const tbody = document.getElementById('productsBody');
    if (!tbody) return;

    tbody.innerHTML = data.map(p => `
        <tr>
            <td>
                <div class="img-container">
                    <img src="${p.img}" class="prod-img" loading="lazy" alt="${p.name}" 
                         onerror="this.src='https://via.placeholder.com/50?text=Error'">
                </div>
            </td>
            <td>${p.name}</td>
            <td>${p.price} ₪</td>
            <td><span class="badge ${p.status}">${p.status === 'available' ? 'متوفر' : 'نفذ'}</span></td>
            <td>
                <button class="btn-edit" onclick="alert('سيتم إضافة التعديل قريباً')"><i class="fas fa-edit"></i></button>
                <button class="btn-delete" onclick="openDeleteModal(${p.id})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

// --- نظام التنقل بين الصفحات ---
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('data-target');
        const targetSection = document.getElementById(targetId);

        if (targetSection) {
            // إخفاء الأقسام وإزالة التنشيط عن الروابط
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));

            // إظهار القسم المختار
            this.classList.add('active');
            targetSection.classList.add('active');

            // إجراءات خاصة بكل صفحة
            if (targetId === 'home') initSalesChart();
            if (targetId === 'products') renderProducts();
        }
    });
});

// --- إضافة منتج جديد ---
const productForm = document.getElementById('productForm');
if (productForm) {
    productForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('pName').value;
        const price = document.getElementById('pPrice').value;
        let imgPath = document.getElementById('pImg').value || "default.jpg";

        if (!imgPath.startsWith('images/') && !imgPath.startsWith('http')) {
            imgPath = "images/" + imgPath;
        }

        const newProduct = {
            id: Date.now(),
            name,
            price: parseFloat(price),
            status: "available",
            img: imgPath
        };

        products.push(newProduct);
        localStorage.setItem('products', JSON.stringify(products));
        this.reset();
        alert("تمت إضافة المنتج بنجاح!");
        renderProducts(); 
    });
}

// --- نظام الحذف ---
window.openDeleteModal = function(id) {
    deleteId = id;
    const modal = document.getElementById('deleteModal');
    if (modal) modal.style.display = 'flex';
};

window.closeModal = function() {
    const modal = document.getElementById('deleteModal');
    if (modal) modal.style.display = 'none';
};

const confirmBtn = document.getElementById('confirmDelete');
if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
        products = products.filter(p => p.id !== deleteId);
        localStorage.setItem('products', JSON.stringify(products));
        renderProducts();
        closeModal();
    });
}

// --- البحث والوضع الداكن ---
const searchInput = document.getElementById('globalSearch');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = products.filter(p => p.name.toLowerCase().includes(term));
        renderProducts(filtered);
    });
}

const darkModeToggle = document.getElementById('darkModeToggle');
if (darkModeToggle) {
    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        
        const icon = darkModeToggle.querySelector('i');
        if (icon) {
            icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
            icon.style.color = isDark ? "#ffca28" : "";
        }
    });
}

// --- التشغيل المبدئي ---
$(document).ready(function() {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }
    renderProducts();
    initSalesChart();
});