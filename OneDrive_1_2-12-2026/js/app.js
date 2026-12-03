const base = [
    { user: 'admin', pass: '123', rol: 'Administrador', url: 'dashboard.html' },
    { user: 'cliente', pass: '123', rol: 'Cliente', url: 'index.html' },
    { user: 'programador', pass: '123', rol: 'Programador', url: 'dashboard.html' }
];

function iniciarSesion(e) {
    e.preventDefault();

    const inputUser = document.getElementById('inputUser').value.trim();
    const inputPass = document.getElementById('inputPass').value.trim();

    const usuarioAutenticado = base.find(
        u => u.user === inputUser && u.pass === inputPass
    );

    if (usuarioAutenticado) {
        registrarAcceso();
        sessionStorage.setItem('sesionActiva', JSON.stringify(usuarioAutenticado));
        window.location.href = usuarioAutenticado.url;
    } else {
        document.getElementById('errorMsg').classList.remove('d-none');
    }
}

function cerrarSesion() {
    if (confirm("¿Estás seguro de que deseas cerrar la sesión?")) {
        sessionStorage.removeItem('sesionActiva');
        window.location.href = 'login.html';
    }
}

function saltarLoginSiAutenticado() {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));
    if (sesion) {
        alert(`Ya tienes una sesión iniciada como ${sesion.rol}`);
        window.location.href = sesion.url;
    }
}

function verificarAcceso(rolRequerido) {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));
    if (!sesion) {
        window.location.href = 'login.html';
    } else if (sesion.rol === 'Programador') {
        document.getElementById('infoUsuario').textContent = `${sesion.user} (${sesion.rol})`;
    } else if (sesion.rol !== rolRequerido) {
        window.location.href = sesion.url;
    } else {
        document.getElementById('infoUsuario').textContent = `${sesion.user} (${sesion.rol})`;
    }
}

function registrarAcceso() {
    let accesos = JSON.parse(sessionStorage.getItem('historialAccesos')) || [];
    const ahora = new Date();
    const fecha = ahora.toISOString().split('T')[0];
    const hora = ahora.toTimeString().split(' ')[0];
    const fechaHora = `${fecha} ${hora}`;
    accesos.push(`Acceso ${accesos.length + 1}: ${fechaHora}`);
    sessionStorage.setItem('historialAccesos', JSON.stringify(accesos));
}

const productos = [
    { id: 1, nombre: 'Audifonos Bluetooth', codigo: 'MT-001', categoria: 'Audio', precio: 399, stock: 45, imagen: 'https://images.unsplash.com/photo-1559743345-24713f59f5e3?auto=format&fit=crop&w=600&q=80' },
    { id: 2, nombre: 'Reloj inteligente', codigo: 'MT-002', categoria: 'Tecnología', precio: 699, stock: 8, imagen: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { id: 3, nombre: 'Bocina portatil', codigo: 'MT-003', categoria: 'Audio', precio: 499, stock: 32, imagen: 'https://images.unsplash.com/photo-1549400854-b4300f444934?auto=format&fit=crop&w=600&q=80' },
    { id: 4, nombre: 'Cargador rapido', codigo: 'MT-004', categoria: 'Accesorios', precio: 199, stock: 120, imagen: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80' },
    { id: 5, nombre: 'Teclado inalambrico', codigo: 'MT-005', categoria: 'Accesorios', precio: 549, stock: 5 },
    { id: 6, nombre: 'Mouse inalambrico', codigo: 'MT-006', categoria: 'Accesorios', precio: 249, stock: 0 }
];

function seleccionarProducto(id) {
    sessionStorage.setItem('productoSeleccionado', id);
}

function obtenerProductoSeleccionado() {
    const id = Number(sessionStorage.getItem('productoSeleccionado')) || 1;
    return productos.find(p => p.id === id);
}

function mostrarProducto() {
    const p = obtenerProductoSeleccionado();
    document.getElementById('imgProducto').src = p.imagen;
    document.getElementById('imgProducto').alt = p.nombre;
    document.getElementById('nombreProducto').textContent = p.nombre;
    document.getElementById('codigoProducto').textContent = `Código de barras: ${p.codigo}`;
    document.getElementById('precioProducto').textContent = `$${p.precio.toFixed(2)}`;
}

function agregarAlCarrito() {
    const p = obtenerProductoSeleccionado();
    const cantidad = Math.max(1, parseInt(document.getElementById('cantidadProducto').value) || 1);
    let carrito = JSON.parse(sessionStorage.getItem('carrito')) || [];
    const existente = carrito.find(i => i.id === p.id);
    if (existente) {
        existente.cantidad += cantidad;
    } else {
        carrito.push({ id: p.id, cantidad: cantidad });
    }
    sessionStorage.setItem('carrito', JSON.stringify(carrito));
}

function mostrarCarrito() {
    const carrito = JSON.parse(sessionStorage.getItem('carrito')) || [];
    const lista = document.getElementById('listaCarrito');
    let subtotal = 0;
    lista.innerHTML = '';
    if (carrito.length === 0) {
        lista.innerHTML = '<tr><td colspan="5" class="text-center">Tu carrito esta vacio</td></tr>';
    }
    carrito.forEach(item => {
        const p = productos.find(prod => prod.id === item.id);
        subtotal += p.precio * item.cantidad;
        lista.innerHTML += `<tr>
            <td><img src="${p.imagen}" width="50" alt="${p.nombre}"></td>
            <td>${p.nombre}</td>
            <td>$${p.precio.toFixed(2)}</td>
            <td><input type="number" class="form-control form-control-sm" value="${item.cantidad}" min="1" style="width: 60px;" onchange="cambiarCantidad(${p.id}, this.value)"></td>
            <td><button class="btn btn-danger btn-sm" type="button" onclick="eliminarProducto(${p.id})"><i class="bi bi-trash"></i></button></td>
        </tr>`;
    });
    const iva = subtotal * 0.16;
    document.getElementById('subtotalCarrito').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('ivaCarrito').textContent = `$${iva.toFixed(2)}`;
    document.getElementById('totalCarrito').textContent = `$${(subtotal + iva).toFixed(2)}`;
}

function cambiarCantidad(id, valor) {
    const carrito = JSON.parse(sessionStorage.getItem('carrito')) || [];
    const item = carrito.find(i => i.id === id);
    item.cantidad = Math.max(1, parseInt(valor) || 1);
    sessionStorage.setItem('carrito', JSON.stringify(carrito));
    mostrarCarrito();
}

function eliminarProducto(id) {
    const carrito = (JSON.parse(sessionStorage.getItem('carrito')) || []).filter(i => i.id !== id);
    sessionStorage.setItem('carrito', JSON.stringify(carrito));
    mostrarCarrito();
}

function mostrarTotalPedido() {
    const carrito = JSON.parse(sessionStorage.getItem('carrito')) || [];
    let subtotal = 0;
    carrito.forEach(item => {
        const p = productos.find(prod => prod.id === item.id);
        subtotal += p.precio * item.cantidad;
    });
    document.getElementById('totalPedido').textContent = `$${(subtotal * 1.16).toFixed(2)} MXN`;
}

function obtenerInventario() {
    return productos.concat(JSON.parse(sessionStorage.getItem('productosRegistrados')) || []);
}

function estadoStock(stock) {
    if (stock === 0) return { clase: 'rojo', texto: 'Agotado' };
    if (stock <= 10) return { clase: 'amarillo', texto: 'Stock bajo' };
    return { clase: 'verde', texto: 'Disponible' };
}

function mostrarInventario() {
    const lista = document.getElementById('listaInventario');
    lista.innerHTML = '';
    obtenerInventario().forEach(p => {
        const estado = estadoStock(p.stock);
        lista.innerHTML += `<tr><td>${p.nombre}</td><td>${p.codigo}</td><td>${p.categoria}</td><td>$${p.precio}</td><td>${p.stock}</td><td><span class="estado ${estado.clase}">${estado.texto}</span></td></tr>`;
    });
}

function mostrarDashboard() {
    const inventario = obtenerInventario();
    const unidades = inventario.reduce((total, p) => total + p.stock, 0);
    const bajos = inventario.filter(p => p.stock > 0 && p.stock <= 10);
    const agotados = inventario.filter(p => p.stock === 0);
    document.getElementById('totalProductos').textContent = inventario.length;
    document.getElementById('totalUnidades').textContent = unidades.toLocaleString();
    document.getElementById('totalBajo').textContent = bajos.length;
    document.getElementById('totalAgotados').textContent = agotados.length;
    const lista = document.getElementById('listaReabastecer');
    lista.innerHTML = '';
    inventario.filter(p => p.stock <= 10).sort((a, b) => a.stock - b.stock).forEach(p => {
        lista.innerHTML += `<div class="alerta"><span>${p.nombre}</span><span class="estado ${estadoStock(p.stock).clase}">${p.stock} pzas</span></div>`;
    });
}

function guardarProducto() {
    const nombre = document.getElementById('nombreRegistro').value.trim();
    const codigo = document.getElementById('codigoRegistro').value.trim();
    const categoria = document.getElementById('categoriaRegistro').value;
    const precio = document.getElementById('precioRegistro').value;
    const stock = document.getElementById('stockRegistro').value;
    const descripcion = document.getElementById('descripcionRegistro').value.trim();

    if (!nombre || !codigo || categoria === 'Selecciona una opción' || precio === '' || stock === '') {
        alert('Completa todos los campos del producto');
        return;
    }
    if (Number(precio) < 0 || Number(stock) < 0) {
        alert('El precio y el stock no pueden ser negativos');
        return;
    }
    const inventario = obtenerInventario();
    if (inventario.some(p => p.codigo.toLowerCase() === codigo.toLowerCase())) {
        alert('Ya existe un producto con ese código');
        return;
    }
    const registrados = JSON.parse(sessionStorage.getItem('productosRegistrados')) || [];
    registrados.push({ id: inventario.length + 1, nombre: nombre, codigo: codigo, categoria: categoria, precio: Number(precio), stock: parseInt(stock), descripcion: descripcion });
    sessionStorage.setItem('productosRegistrados', JSON.stringify(registrados));
    alert('Producto guardado correctamente');
    window.location.href = 'inventario.html';
}