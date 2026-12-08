// const STORAGE = "SURTIDO_PEDIDOS";
if("serviceWorker" in navigator){

    navigator.serviceWorker.register(
        "./service-worker.js"
    );

}


let productoEditando = null;
let accionPendiente = null;

const LS_PEDIDO = "SURTIDO_PEDIDO_ACTUAL";
const LS_HISTORIAL = "SURTIDO_HISTORIAL";


let fotosInicio = [];
let fotosFinal = [];
let productos = [];

const pedidoGuardado =
JSON.parse(
    localStorage.getItem(
        LS_PEDIDO
    )
);

if(pedidoGuardado){

    productos =
        pedidoGuardado.productos || [];

    fotosInicio =
        pedidoGuardado.fotosInicio || [];

    fotosFinal =
        pedidoGuardado.fotosFinal || [];

}

let filtroActual = "todos";

console.log("productos:", productos);
console.log("es array:", Array.isArray(productos));

function guardarPedido(){

    const pedido = {

        fecha:new Date(),

        productos,

        fotosInicio,

        fotosFinal

    };

    localStorage.setItem(
        LS_PEDIDO,
        JSON.stringify(pedido)
    );

}

// historial
function guardarPedidoEnHistorial(){

    const nombre =
    prompt(
        "Nombre del pedido"
    );

    if(!nombre){
        return;
    }

    const historial =
    JSON.parse(
        localStorage.getItem(
            LS_HISTORIAL
        )
    ) || [];

    const pedido = {

        id: Date.now(),

        nombre,

        fecha: new Date(),

        productos: [...productos],

        fotosInicio: [...fotosInicio],

        fotosFinal: [...fotosFinal]

    };

    historial.push(
        pedido
    );

    localStorage.setItem(

        LS_HISTORIAL,

        JSON.stringify(
            historial
        )

    );

    mostrarToast(
        "Pedido guardado"
    );

}
///

function agregarProducto() {

    const codigo =
        document.getElementById("codigo").value;

    const descripcion =
        document.getElementById("descripcion").value;

    const cantidad =
        document.getElementById("cantidad").value;

    if(!codigo || !descripcion || !cantidad){
        return;
    }

    productos.push({

        id: crypto.randomUUID(),

        codigo,
        descripcion,
        cantidad,

        surtido:false

    });

    guardarPedido();

    renderProductos();

    document.getElementById("codigo").value="";
    document.getElementById("descripcion").value="";
    document.getElementById("cantidad").value="";
}

function toggleProducto(id){

    const producto =
        productos.find(p=>p.id===id);

    producto.surtido =
        !producto.surtido;

    guardarPedido();

    renderProductos();

}

function eliminarProducto(id){

    productos =
        productos.filter(
            p=>p.id!==id
        );

    guardarPedido();

    renderProductos();

}

function cambiarFiltro(filtro){

    filtroActual=filtro;

    document
        .querySelectorAll(".filtros button")
        .forEach(btn=>btn.classList.remove("activo"));

    event.target.classList.add("activo");

    renderProductos();
}

console.log("productos:", productos);
console.log("es array:", Array.isArray(productos));

if(!Array.isArray(productos)){

    console.warn(
        "productos NO es array",
        productos
    );

    productos = [];

}
function renderProductos(){

    const lista =
        document.getElementById(
            "listaProductos"
        );

        if(!lista) return;

    lista.innerHTML="";

    let datos = Array.isArray(productos)
    ? [...productos]
    : [];

    const texto=
        document.getElementById("buscar")
        .value
        .toLowerCase();

    datos=datos.filter(item=>

        item.descripcion
        .toLowerCase()
        .includes(texto)

        ||

        item.codigo
        .toLowerCase()
        .includes(texto)

    );

    if(filtroActual==="pendientes"){

        datos=datos.filter(
            p=>!p.surtido
        );
    }

    if(filtroActual==="listos"){

        datos=datos.filter(
            p=>p.surtido
        );
    }

    datos.forEach(producto=>{

        lista.innerHTML += `

            <div
                class="producto ${producto.surtido ? "listo" : ""}"
                onclick="toggleProducto('${producto.id}')"
            >

                <div class="check"></div>

                <div class="info">

                    <div class="codigo">
                        ${producto.codigo}
                    </div>

                    <div class="descripcion">
                        ${producto.descripcion}
                    </div>

                </div>

                <div class="cantidad">

                    CANT.

                    <br>

                    ${producto.cantidad}

                    <br><br>

                    <button
                        onclick="event.stopPropagation(); editarProducto('${producto.id}')">
                        ✏️
                        </button>

                </div>

            </div>

        `;
    });

    actualizarResumen();
}

function actualizarResumen(){

    const total =
        productos.length;

    const listos =
        productos.filter(
            p=>p.surtido
        ).length;

    document.getElementById(
        "contadorTexto"
    ).innerText =
        `${listos} / ${total}`;

    const porcentaje =
        total>0
        ? (listos/total)*100
        : 0;

    document.getElementById(
        "barraProgreso"
    ).style.width =
        porcentaje + "%";
}

function reiniciarPedido(){

    mostrarAlerta(
        "Reiniciar Pedido",
        "Se eliminarán productos y fotografías del pedido actual.",
        function(){

            productos = [];
            fotosInicio = [];
            fotosFinal = [];

            localStorage.removeItem(
                LS_PEDIDO
            );

            renderProductos();
            renderFotosInicio();
            renderFotosFinal();

            actualizarResumen();

        }
    );

}

renderProductos();


// MODAL

function abrirModal(){

    productoEditando = null;

    document.getElementById(
        "tituloModal"
    ).innerText =
    "Nuevo Producto";

    document.getElementById("codigo").value="";
    document.getElementById("descripcion").value="";
    document.getElementById("cantidad").value="";

    document
        .getElementById("modalProducto")
        .classList
        .remove("oculto");

}

function cerrarModal(){

    document
        .getElementById("modalProducto")
        .classList
        .add("oculto");

}

// MODAL GUARDAR PEDIDO 
function abrirGuardarPedido(){

    document
    .getElementById(
    "modalGuardarPedido"
    )
    .classList
    .remove("oculto");

}

function cerrarGuardarPedido(){

    document
    .getElementById(
    "modalGuardarPedido"
    )
    .classList
    .add("oculto");

}

function confirmarGuardarPedido(){

    const nombre =
    document
    .getElementById(
    "nombrePedido"
    )
    .value
    .trim();

    if(!nombre){
        return;
    }

    const historial =
    JSON.parse(
        localStorage.getItem(
        LS_HISTORIAL)
    ) || [];

    historial.push({

        id: Date.now(),

        nombre,

        fecha: new Date(),

        productos:
        [...productos],

        fotosInicio:
        [...fotosInicio],

        fotosFinal:
        [...fotosFinal]

    });

    localStorage.setItem(

        LS_HISTORIAL,

        JSON.stringify(
            historial
        )

    );

    cerrarGuardarPedido();

}

// GUARDAR EDITAR

function guardarProducto(){

    console.log("Guardar producto");


    const codigo =
    document.getElementById("codigo").value;

    const descripcion =
    document.getElementById("descripcion").value;

    const cantidad =
    document.getElementById("cantidad").value;

    if(
        !codigo ||
        !descripcion ||
        !cantidad
    ){
        return;
    }

    if(productoEditando){

        productoEditando.codigo =
        codigo;

        productoEditando.descripcion =
        descripcion;

        productoEditando.cantidad =
        cantidad;

    }else{

        productos.push({

            id:crypto.randomUUID(),

            codigo,
            descripcion,
            cantidad,

            surtido:false

        });

    }

    guardarPedido();

    renderProductos();

    cerrarModal();
}

function editarProducto(id){

    const producto =
    productos.find(
        p=>p.id===id
    );

    productoEditando =
    producto;

    document.getElementById(
        "tituloModal"
    ).innerText =
    "Editar Producto";

    document.getElementById(
        "codigo"
    ).value =
    producto.codigo;

    document.getElementById(
        "descripcion"
    ).value =
    producto.descripcion;

    document.getElementById(
        "cantidad"
    ).value =
    producto.cantidad;

    document
        .getElementById(
        "modalProducto")
        .classList
        .remove("oculto");
}

// fotos

function comprimirImagen(file, callback){

    const lector = new FileReader();

    lector.onload = function(e){

        const img = new Image();

        img.onload = function(){

            const canvas =
                document.createElement("canvas");

            let ancho = img.width;
            let alto = img.height;

            const max = 1280;

            if(ancho > alto){

                if(ancho > max){

                    alto *= max / ancho;
                    ancho = max;

                }

            }else{

                if(alto > max){

                    ancho *= max / alto;
                    alto = max;

                }

            }

            canvas.width = ancho;
            canvas.height = alto;

            const ctx =
                canvas.getContext("2d");

            ctx.drawImage(
                img,
                0,
                0,
                ancho,
                alto
            );

            const comprimida =
                canvas.toDataURL(
                    "image/jpeg",
                    0.70
                );

            callback(comprimida);

        };

        img.src = e.target.result;

    };

    lector.readAsDataURL(file);
}



// fotos iniciales

function cargarFotosInicio(event){

    const archivos = event.target.files;

    console.log("Foto seleccionada");

    Array.from(archivos).forEach(archivo=>{

        const lector = new FileReader();

        lector.onload = function(e){

            fotosInicio.push(
                e.target.result
            );

            guardarPedido();

            renderFotosInicio();

        };

        lector.readAsDataURL(archivo);

    });

}

// render iniciales

function renderFotosInicio(){

    const galeria =
    document.getElementById(
        "galeriaInicio"
    );

    if(!galeria) return;

    galeria.innerHTML = "";

    fotosInicio.forEach((foto,index)=>{

        galeria.innerHTML += `
            <div class="foto-card">
                <img src="${foto}">
                <button
                    class="borrar-foto"
                    onclick="eliminarFotoInicio(${index})">
                    ×
                </button>
            </div>
        `;
    });

}

// eliminar foto inicio

function eliminarFotoInicio(index){

    fotosInicio.splice(index,1);

    guardarPedido();

    renderFotosInicio();

}

// fotos finales

function cargarFotosFinal(event){

    Array.from(event.target.files)
    .forEach(file=>{

        comprimirImagen(
            file,
            function(imagen){

                fotosFinal.push(
                    imagen
                );

                guardarPedido();

                renderFotosFinal();

            }
        );

    });

}

// render finales

function renderFotosFinal(){

    const galeria =
    document.getElementById(
        "galeriaFinal"
    );

    if(!galeria) return;

    galeria.innerHTML = "";

    fotosFinal.forEach((foto,index)=>{

        galeria.innerHTML += `
            <div class="foto-card">
                <img src="${foto}">
                <button
                    class="borrar-foto"
                    onclick="eliminarFotoInicio(${index})">
                    ×
                </button>
            </div>
        `;
    });

}

// eliminar foto final

function eliminarFotoFinal(index){

    fotosFinal.splice(index,1);

    guardarPedido();

    renderFotosFinal();

}

// historial

function moverAHistorial(){

    const pedidoActual =
    JSON.parse(
        localStorage.getItem(
        LS_PEDIDO
    ));

    if(!pedidoActual){
        return;
    }

    let historial =
    JSON.parse(
    localStorage.getItem(
        LS_HISTORIAL
    )) || [];

    historial.push({

        id:Date.now(),

        fecha:new Date(),

        ...pedidoActual

    });

    localStorage.setItem(

        LS_HISTORIAL,

        JSON.stringify(
            historial
        )

    );

}

// exportar excel

function exportarExcel(nombre){

    const wb =
    XLSX.utils.book_new();

    const resumen = [

        [
            "Fecha"
        ],

        [
            new Date()
            .toLocaleString()
        ],

        [
            "Productos"
        ],

        [
            productos.length
        ],

        [
            "Fotos Inicio"
        ],

        [
            fotosInicio.length
        ],

        [
            "Fotos Final"
        ],

        [
            fotosFinal.length
        ]

    ];

    const wsResumen =
    XLSX.utils.json_to_sheet(
        []
    );

    XLSX.utils.sheet_add_aoa(
        wsResumen,
        resumen
    );

    XLSX.utils.book_append_sheet(

        wb,

        wsResumen,

        "Resumen"

    );

    const productosExcel = productos.map(p => ({
    Código: p.codigo,
    Descripción: p.descripcion,
    Cantidad: p.cantidad,
    Surtido: p.surtido ? "Sí" : "No"
}));

const wsProductos =
XLSX.utils.json_to_sheet(productosExcel);

    XLSX.utils.book_append_sheet(

        wb,

        wsProductos,

        "Productos"

    );

    XLSX.writeFile(
        wb,
        `${nombre}.xlsx`
    );

}

// finalizar pedido

function finalizarPedido(){

    exportarExcel();

    moverAHistorial();

    localStorage.removeItem(
        LS_PEDIDO
    );

    alert(
        "Pedido exportado"
    );

    location.reload();

}

// alerta 

function mostrarAlerta(
    titulo,
    mensaje,
    callback
){

    document.getElementById(
        "tituloAlerta"
    ).innerText =
    titulo;

    document.getElementById(
        "mensajeAlerta"
    ).innerText =
    mensaje;

    accionPendiente =
    callback;

    document
        .getElementById(
        "modalAlerta"
    )
    .classList
    .remove("oculto");

}

function cerrarAlerta(){

    document
    .getElementById(
    "modalAlerta"
    )
    .classList
    .add("oculto");

}

window.addEventListener("DOMContentLoaded", () => {

    const btnConfirmar =
    document.getElementById(
        "btnConfirmar"
    );

    console.log(btnConfirmar);

    if(!btnConfirmar) return;

    btnConfirmar.addEventListener(
        "click",
        () => {

            if(accionPendiente){

                accionPendiente();

            }

            cerrarAlerta();

        }
    );

});

// render historial 
function renderHistorial(){

    const lista =
    document.getElementById(
        "listaHistorial"
    );

    if(!lista) return;

    const historial =
    JSON.parse(
        localStorage.getItem(
            LS_HISTORIAL
        )
    ) || [];

    lista.innerHTML = "";

    historial.reverse().forEach(
    pedido => {

       lista.innerHTML += `

<div class="producto">

    <div class="info">

        <div class="descripcion">
            ${pedido.nombre || "Pedido sin nombre"}
        </div>

        <small>
        ${new Date(
            pedido.fecha
        ).toLocaleString()}
        </small>

        <br>

        <small>
        ${pedido.productos?.length || 0}
        productos
        </small>

        <br>

        <small>
        ${pedido.fotosInicio?.length || 0}
        fotos inicio
        </small>

        <br>

        <small>
        ${pedido.fotosFinal?.length || 0}
        fotos final
        </small>

        <br><br>

        <button
        onclick="verFotos(${
            pedido.id
        })">

        📸 Ver Fotos

        </button>

    </div>

</div>

`;

    });

}

// fotos 
function verFotos(id){

    const historial =
    JSON.parse(
        localStorage.getItem(
            LS_HISTORIAL
        )
    ) || [];

    const pedido =
    historial.find(
        p => p.id == id
    );

    if(!pedido) return;

    const contenido =
    document.getElementById(
        "contenidoFotos"
    );

    contenido.innerHTML = "";

    pedido.fotosInicio.forEach(
        foto => {

            contenido.innerHTML +=

            `
            <img src="${foto}">
            `;

        }
    );

    pedido.fotosFinal.forEach(
        foto => {

            contenido.innerHTML +=

            `
            <img src="${foto}">
            `;

        }
    );

    document
    .getElementById(
        "modalFotos"
    )
    .classList
    .remove("oculto");

}

// cerrar fotos 
function cerrarFotos(){

    document
    .getElementById(
        "modalFotos"
    )
    .classList
    .add("oculto");

}

// exportar

function abrirExportar(){

    document
    .getElementById(
    "modalExportar"
    )
    .classList
    .remove("oculto");

}

function cerrarExportar(){

    document
    .getElementById(
    "modalExportar"
    )
    .classList
    .add("oculto");

}

function confirmarExportar(){

    let nombre =

    document
    .getElementById(
    "nombreExcel"
    )
    .value
    .trim();

    if(!nombre){

        nombre =
        "Pedido";

    }

    exportarExcel(nombre);

    cerrarExportar();

}


if(document.getElementById("listaProductos")){

    renderProductos();
    renderFotosInicio();
    renderFotosFinal();

}

if(document.getElementById("listaHistorial")){

    renderHistorial();

}

