/**
 * Script de prueba para verificar la carga de JavaScript
 */

console.log('🧪 [TEST] Script de prueba cargado exitosamente');
console.log('🧪 [TEST] Timestamp:', new Date().toISOString());
console.log('🧪 [TEST] Document ready state:', document.readyState);

// Verificar elementos del DOM
document.addEventListener('DOMContentLoaded', function() {
    console.log('🧪 [TEST] DOM Content Loaded');
    
    // Buscar botones de chat
    const startChatBtn = document.getElementById('startChatBtn');
    const openChatBtn = document.getElementById('open-chat-btn');
    
    console.log('🧪 [TEST] startChatBtn:', startChatBtn);
    console.log('🧪 [TEST] open-chat-btn:', openChatBtn);
    
    // Verificar VelziaModals
    console.log('🧪 [TEST] window.VelziaModals:', window.VelziaModals);
    console.log('🧪 [TEST] typeof VelziaModals:', typeof window.VelziaModals);
    
    // Listar todos los elementos con "chat" en el ID
    const chatElements = document.querySelectorAll('[id*="chat"]');
    console.log('🧪 [TEST] Elementos con "chat" en ID:', Array.from(chatElements).map(el => ({
        id: el.id,
        tag: el.tagName,
        text: el.textContent?.substring(0, 50)
    })));
    
    // Verificar si hay errores en la consola
    window.addEventListener('error', function(e) {
        console.error('🧪 [TEST] Error detectado:', e.error);
    });
});

// Función de prueba para el modal
window.testChatModal = function() {
    console.log('🧪 [TEST] Función testChatModal ejecutada');
    
    if (window.VelziaModals) {
        try {
            const modals = new window.VelziaModals();
            const result = modals.createModal('test-modal-' + Date.now(), '<div class="p-4"><h3>Modal de Prueba</h3><p>Este es un modal de prueba.</p></div>', {
                title: 'Modal de Prueba',
                size: 'medium',
                closeOnOverlay: true,
                closeOnEscape: true
            });
            console.log('🧪 [TEST] Modal de prueba creado:', result);
        } catch (error) {
            console.error('🧪 [TEST] Error al crear modal de prueba:', error);
        }
    } else {
        console.error('🧪 [TEST] VelziaModals no disponible');
    }
};

console.log('🧪 [TEST] Script de prueba completamente cargado');