const inventoryForm = document.getElementById('inventory-form');
const inventoryTable = document.querySelector('#inventory-table tbody');
const productsGrid = document.getElementById('products-grid');
const salesQtyInput = document.getElementById('sales-quantity');
const sellBtn = document.getElementById('sell-btn');
const modal = document.getElementById('product-modal');
const closeModal = document.querySelector('.close-modal');

// Referencia al campo de archivo
const imageFileInput = document.getElementById('image-file');

let inventory = JSON.parse(localStorage.getItem('eduStockData')) || [];
let editIndex = null;
let selectedProductIndex = null;

const DEFAULT_IMG = "https://img.icons8.com/papercut/100/pencil.png";


const save = () => localStorage.setItem('eduStockData', JSON.stringify(inventory));

function updateUI() {
    if (inventoryTable) {
        inventoryTable.innerHTML = '';
        inventory.forEach((item, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><img src="${item.img || DEFAULT_IMG}" class="table-img" width="50" height="50"></td>
                <td><strong>${item.name}</strong></td>
                <td>${item.quantity} unds</td>
                <td>$${item.price}</td>
                <td>
                    <button class="edit-btn" onclick="prepareEdit(${index})">Editar</button>
                    <button class="delete-btn" onclick="deleteItem(${index})">Eliminar</button>
                </td>
            `;
            inventoryTable.appendChild(row);
        });
    }

    if (productsGrid) {
        productsGrid.innerHTML = '';
        inventory.forEach((item, index) => {
            if (parseInt(item.quantity) > 0) {
                const card = document.createElement('div');
                card.className = 'product-card';
                card.innerHTML = `
                    <img src="${item.img || DEFAULT_IMG}" class="card-img">
                    <h3>${item.name}</h3>
                    <p>$${item.price}</p>
                    <small>Stock: ${item.quantity}</small>
                `;
                card.onclick = () => openModal(index);
                productsGrid.appendChild(card);
            }
        });
    }
}

// Función para convertir archivo a Base64
function getBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

if (inventoryForm) {
    inventoryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        let imageBase64 = null;
        
        // Si hay un archivo seleccionado, lo convertimos
        if (imageFileInput.files && imageFileInput.files[0]) {
            imageBase64 = await getBase64(imageFileInput.files[0]);
        } else if (editIndex !== null) {
            // Si estamos editando y no subimos foto nueva, mantenemos la anterior
            imageBase64 = inventory[editIndex].img;
        }

        const data = {
            name: document.getElementById('name').value,
            img: imageBase64, 
            quantity: document.getElementById('quantity').value,
            price: document.getElementById('price').value
        };

        if (editIndex !== null) {
            inventory[editIndex] = data;
            editIndex = null;
            document.getElementById('submit-btn').textContent = '📦 Registrar en Catálogo';
        } else {
            inventory.push(data);
        }
        
        save();
        inventoryForm.reset();
        updateUI();
    });

    [document.getElementById('quantity'), document.getElementById('price')].forEach(input => {
        input.addEventListener('input', (e) => e.target.value = e.target.value.replace(/[^0-9.]/g, ''));
    });
}

// Lógica de ventas y modales se mantiene igual
function openModal(index) {
    selectedProductIndex = index;
    const item = inventory[index];
    document.getElementById('modal-name').textContent = item.name;
    document.getElementById('modal-price').textContent = item.price;
    document.getElementById('modal-stock').textContent = item.quantity;
    const modalImg = document.getElementById('modal-img');
    if (modalImg) modalImg.src = item.img || DEFAULT_IMG;
    modal.style.display = 'block';
}

if (closeModal) {
    closeModal.onclick = () => modal.style.display = 'none';
    window.onclick = (e) => { if (e.target == modal) modal.style.display = 'none'; };
}

if (sellBtn) {
    sellBtn.addEventListener('click', () => {
        const rawValue = salesQtyInput.value; // Obtenemos el texto original
        const item = inventory[selectedProductIndex];

        // Validación: No permitir ceros a la izquierda y asegurar que sea un número positivo
        const isValidFormat = /^[1-9][0-9]*$/.test(rawValue);

        if (isValidFormat) {
            const qty = parseInt(rawValue);

            if (qty <= parseInt(item.quantity)) {
                item.quantity = parseInt(item.quantity) - qty;
                save();
                updateUI();
                modal.style.display = 'none';
                salesQtyInput.value = '';
                alert("✅ Despacho procesado exitosamente.");
            } else {
                alert("❌ Error: Stock insuficiente.");
            }
        } else {
            alert("⚠️ Por favor ingrese una cantidad válida (sin ceros a la izquierda y mayor a 0).");
        }
    });
}

window.deleteItem = (index) => {
    if(confirm("¿Eliminar?")) { inventory.splice(index, 1); save(); updateUI(); }
};

window.prepareEdit = (index) => {
    const item = inventory[index];
    document.getElementById('name').value = item.name;
    document.getElementById('quantity').value = item.quantity;
    document.getElementById('price').value = item.price;
    editIndex = index;
    document.getElementById('submit-btn').textContent = '🔄 Actualizar Artículo';
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

updateUI();