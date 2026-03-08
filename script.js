// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    // Variables globales
    let meals = [];
    let mealCounter = 0;
    
    // Elementos del DOM
    const mealsCountElement = document.getElementById('meals-count');
    const daysCountElement = document.getElementById('days-count');
    const supplementsCountElement = document.getElementById('supplements-count');
    const mealsContainer = document.getElementById('meals-container');
    const addMealBtn = document.getElementById('add-meal-btn');
    const mealModal = document.getElementById('meal-modal');
    const mealModalTitle = document.getElementById('meal-modal-title');
    const mealForm = document.getElementById('meal-form');
    const closeMealModal = document.getElementById('close-meal-modal');
    const cancelMealBtn = document.getElementById('cancel-meal-btn');
    const previewSection = document.getElementById('preview-section');
    const closePreviewBtn = document.getElementById('close-preview');
    const pdfPreview = document.getElementById('pdf-preview');
    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    const editPlanBtn = document.getElementById('edit-plan-btn');
    const clientModal = document.getElementById('client-modal');
    const clientNameInput = document.getElementById('client-name');
    const planNameInput = document.getElementById('plan-name');
    const planDurationInput = document.getElementById('plan-duration');
    const generalNotesInput = document.getElementById('general-notes');
    const closeClientModal = document.getElementById('close-client-modal');
    const confirmClientBtn = document.getElementById('confirm-client-btn');
    const cancelClientBtn = document.getElementById('cancel-client-btn');
    const bottomPreviewBtn = document.getElementById('bottom-preview-btn');
    const bottomGenerateBtn = document.getElementById('bottom-generate-btn');
    
    // Elementos de dieta
    const weekdaysText = document.getElementById('weekdays-text');
    const saturdayText = document.getElementById('saturday-text');
    const sundayText = document.getElementById('sunday-text');
    const supplementsText = document.getElementById('supplements-text');
    
    // Variables para edición
    let isEditingMeal = false;
    let editingMealIndex = null;
    
    // ========== EVENT LISTENERS PARA BOTONES ==========
    
    addMealBtn.addEventListener('click', addMeal);
    bottomPreviewBtn.addEventListener('click', showPreview);
    bottomGenerateBtn.addEventListener('click', generatePDF);
    
    // ========== FUNCIONES PARA MANEJAR COMIDAS ==========
    
    function addMeal() {
        mealModalTitle.textContent = "Nueva Comida";
        document.getElementById('modal-meal-index').value = '';
        mealForm.reset();
        
        isEditingMeal = false;
        editingMealIndex = null;
        
        mealModal.classList.remove('hidden');
    }
    
    function editMeal(index) {
        const meal = meals[index];
        
        mealModalTitle.textContent = "Editar Comida";
        document.getElementById('modal-meal-index').value = index;
        document.getElementById('meal-name').value = meal.name;
        document.getElementById('meal-content').value = meal.content;
        document.getElementById('meal-time').value = meal.time || '';
        document.getElementById('meal-notes').value = meal.notes || '';
        
        isEditingMeal = true;
        editingMealIndex = index;
        
        mealModal.classList.remove('hidden');
    }
    
    function saveMeal(mealData) {
        if (isEditingMeal && editingMealIndex !== null) {
            // Editar comida
            meals[editingMealIndex] = mealData;
        } else {
            // Nueva comida
            mealData.id = Date.now() + Math.random();
            meals.push(mealData);
        }
        
        updateMealsList();
        updateStats();
        saveData();
        closeMealModalFunc();
    }
    
    function deleteMeal(index) {
        const meal = meals[index];
        
        if (confirm(`¿Eliminar la comida "${meal.name}"?`)) {
            meals.splice(index, 1);
            updateMealsList();
            updateStats();
            saveData();
        }
    }
    
    // ========== MANEJO DE FORMULARIOS ==========
    
    mealForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const mealData = {
            name: document.getElementById('meal-name').value,
            content: document.getElementById('meal-content').value.trim(),
            time: document.getElementById('meal-time').value.trim(),
            notes: document.getElementById('meal-notes').value.trim()
        };
        
        if (!mealData.name || !mealData.content) {
            alert('Completa todos los campos requeridos');
            return;
        }
        
        saveMeal(mealData);
    });
    
    // ========== MANEJO DE MODALES ==========
    
    function closeMealModalFunc() {
        mealModal.classList.add('hidden');
        isEditingMeal = false;
        editingMealIndex = null;
    }
    
    function closeClientModalFunc() {
        clientModal.classList.add('hidden');
    }
    
    closeMealModal.addEventListener('click', closeMealModalFunc);
    cancelMealBtn.addEventListener('click', closeMealModalFunc);
    
    closeClientModal.addEventListener('click', closeClientModalFunc);
    cancelClientBtn.addEventListener('click', closeClientModalFunc);
    
    // Cerrar modal al tocar fuera
    [mealModal, clientModal].forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                if (this === mealModal) closeMealModalFunc();
                if (this === clientModal) closeClientModalFunc();
            }
        });
    });
    
    // ========== ACTUALIZACIÓN DE INTERFAZ ==========
    
    function updateMealsList() {
        mealsContainer.innerHTML = '';
        
        if (meals.length === 0) {
            mealsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-utensils"></i>
                    <p>No hay comidas agregadas</p>
                </div>
            `;
            return;
        }
        
        meals.forEach((meal, index) => {
            const mealCard = document.createElement('div');
            mealCard.className = 'meal-card';
            
            // Determinar ícono según tipo de comida
            let icon = 'fa-clock';
            if (meal.name.includes('Desayuno')) icon = 'fa-sun';
            else if (meal.name.includes('Almuerzo')) icon = 'fa-utensils';
            else if (meal.name.includes('Cena')) icon = 'fa-moon';
            else if (meal.name.includes('Media')) icon = 'fa-apple-alt';
            else if (meal.name.includes('Merienda')) icon = 'fa-cookie';
            else if (meal.name.includes('Pre')) icon = 'fa-bolt';
            else if (meal.name.includes('Post')) icon = 'fa-dumbbell';
            
            mealCard.innerHTML = `
                <div class="meal-header">
                    <div class="meal-title">
                        <div class="meal-icon">
                            <i class="fas ${icon}"></i>
                        </div>
                        <div class="meal-name">${meal.name}</div>
                    </div>
                    <div class="meal-time">${meal.time || 'Horario flexible'}</div>
                    <div class="meal-actions">
                        <button class="meal-action-btn edit-meal-btn" data-index="${index}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="meal-action-btn delete-meal-btn" data-index="${index}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="meal-content">${meal.content}</div>
                ${meal.notes ? `
                <div class="meal-notes">
                    <i class="fas fa-sticky-note"></i> ${meal.notes}
                </div>
                ` : ''}
            `;
            
            mealsContainer.appendChild(mealCard);
        });
        
        // Agregar event listeners a los botones
        document.querySelectorAll('.edit-meal-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                editMeal(parseInt(this.dataset.index));
            });
        });
        
        document.querySelectorAll('.delete-meal-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                deleteMeal(parseInt(this.dataset.index));
            });
        });
    }
    
    function updateStats() {
        mealsCountElement.textContent = meals.length;
        
        // Contar días con contenido
        let daysWithContent = 0;
        if (weekdaysText.value.trim()) daysWithContent++;
        if (saturdayText.value.trim()) daysWithContent++;
        if (sundayText.value.trim()) daysWithContent++;
        daysCountElement.textContent = daysWithContent;
        
        // Contar suplementos (líneas no vacías)
        const supplements = supplementsText.value.trim().split('\n').filter(line => line.trim() !== '');
        supplementsCountElement.textContent = supplements.length;
    }
    
    // ========== VISTA PREVIA Y PDF ==========
    
    function showPreview() {
        if (meals.length === 0) {
            alert('Agrega al menos una comida');
            return;
        }
        
        updatePdfPreview();
        previewSection.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
    
    closePreviewBtn.addEventListener('click', function() {
        previewSection.classList.add('hidden');
        document.body.style.overflow = 'auto';
    });
    
    editPlanBtn.addEventListener('click', function() {
        previewSection.classList.add('hidden');
        document.body.style.overflow = 'auto';
    });
    
    function updatePdfPreview() {
        pdfPreview.innerHTML = '';
        
        // Sección de comidas
        meals.forEach((meal, index) => {
            const mealSection = document.createElement('div');
            mealSection.className = 'pdf-meal-section';
            
            let icon = 'fa-clock';
            if (meal.name.includes('Desayuno')) icon = 'fa-sun';
            else if (meal.name.includes('Almuerzo')) icon = 'fa-utensils';
            else if (meal.name.includes('Cena')) icon = 'fa-moon';
            else if (meal.name.includes('Media')) icon = 'fa-apple-alt';
            else if (meal.name.includes('Merienda')) icon = 'fa-cookie';
            else if (meal.name.includes('Pre')) icon = 'fa-bolt';
            else if (meal.name.includes('Post')) icon = 'fa-dumbbell';
            
            mealSection.innerHTML = `
                <div class="pdf-meal-header">
                    <i class="fas ${icon}"></i>
                    <h3>${meal.name}</h3>
                    <span class="pdf-meal-time">${meal.time || 'Horario flexible'}</span>
                </div>
                <div class="pdf-meal-content">${meal.content.replace(/\n/g, '<br>')}</div>
                ${meal.notes ? `
                <div class="pdf-meal-notes">
                    <i class="fas fa-sticky-note"></i> ${meal.notes}
                </div>
                ` : ''}
            `;
            
            pdfPreview.appendChild(mealSection);
        });
        
        // Sección de dieta
        const dietSection = document.createElement('div');
        dietSection.className = 'pdf-diet-section';
        
        dietSection.innerHTML = `
            <div class="pdf-diet-header">
                <h3><i class="fas fa-leaf"></i> DIETA POR DÍAS</h3>
            </div>
            <div class="pdf-diet-grid">
                <div class="pdf-diet-item">
                    <h4><i class="fas fa-calendar-week"></i> Lunes a Viernes</h4>
                    <p>${weekdaysText.value.trim() || 'Sin especificar'}</p>
                </div>
                <div class="pdf-diet-item">
                    <h4><i class="fas fa-calendar-day"></i> Sábado</h4>
                    <p>${saturdayText.value.trim() || 'Sin especificar'}</p>
                </div>
                <div class="pdf-diet-item">
                    <h4><i class="fas fa-calendar-day"></i> Domingo</h4>
                    <p>${sundayText.value.trim() || 'Sin especificar'}</p>
                </div>
                <div class="pdf-diet-item">
                    <h4><i class="fas fa-pills"></i> Suplementos</h4>
                    <p>${supplementsText.value.trim() || 'Sin suplementos'}</p>
                </div>
            </div>
        `;
        
        pdfPreview.appendChild(dietSection);
    }
    
    // ========== GENERACIÓN DE PDF ==========
    
    function generatePDF() {
        if (meals.length === 0) {
            alert('Agrega al menos una comida');
            return;
        }
        
        clientModal.classList.remove('hidden');
    }
    
    confirmClientBtn.addEventListener('click', function() {
        const clientName = clientNameInput.value.trim() || 'Cliente de Luciana Gala';
        const planName = planNameInput.value.trim() || 'Plan de Alimentación';
        const planDuration = planDurationInput.value.trim() || '7 días';
        const generalNotes = generalNotesInput.value.trim();
        
        closeClientModalFunc();
        createAndDownloadPDF(clientName, planName, planDuration, generalNotes);
    });
    
    downloadPdfBtn.addEventListener('click', function() {
        const clientName = clientNameInput.value.trim() || 'Cliente de Luciana Gala';
        const planName = planNameInput.value.trim() || 'Plan de Alimentación';
        const planDuration = planDurationInput.value.trim() || '7 días';
        const generalNotes = generalNotesInput.value.trim();
        
        createAndDownloadPDF(clientName, planName, planDuration, generalNotes);
    });
    
    function createAndDownloadPDF(clientName, planName, planDuration, generalNotes) {
        const pdfContent = createPDFContent(clientName, planName, planDuration, generalNotes);
        
        const tempElement = document.createElement('div');
        tempElement.style.cssText = `
            width: 210mm;
            padding: 15mm;
            background: white;
            font-family: 'Poppins', sans-serif;
            font-size: 11px;
            position: fixed;
            left: -10000px;
            top: -10000px;
        `;
        tempElement.innerHTML = pdfContent;
        document.body.appendChild(tempElement);
        
        html2canvas(tempElement, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        }).then(canvas => {
            document.body.removeChild(tempElement);
            
            const pdf = new jspdf.jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });
            
            const imgWidth = 210;
            const pageHeight = 297;
            const imgHeight = canvas.height * imgWidth / canvas.width;
            
            pdf.addImage(canvas, 'PNG', 0, 0, imgWidth, imgHeight);
            
            let heightLeft = imgHeight;
            let position = 0;
            
            while (heightLeft >= pageHeight) {
                position = heightLeft - pageHeight;
                pdf.addPage();
                pdf.addImage(canvas, 'PNG', 0, -position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }
            
            const fileName = `Plan_${clientName.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0,10)}.pdf`;
            pdf.save(fileName);
        }).catch(error => {
            console.error('Error al generar PDF:', error);
            alert('Error al generar PDF');
        });
    }
    
    function createPDFContent(clientName, planName, planDuration, generalNotes) {
        let mealsHTML = '';
        meals.forEach(meal => {
            let icon = '🕐';
            if (meal.name.includes('Desayuno')) icon = '🌅';
            else if (meal.name.includes('Almuerzo')) icon = '🍽️';
            else if (meal.name.includes('Cena')) icon = '🌙';
            else if (meal.name.includes('Media')) icon = '🍎';
            else if (meal.name.includes('Merienda')) icon = '🍪';
            else if (meal.name.includes('Pre')) icon = '⚡';
            else if (meal.name.includes('Post')) icon = '💪';
            
            mealsHTML += `
                <div style="margin-bottom: 20px; background: #f9f9f9; border-radius: 10px; padding: 15px; border-left: 4px solid #f06292;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span style="font-size: 20px;">${icon}</span>
                            <h3 style="margin: 0; color: #ba68c8; font-size: 14px;">${meal.name}</h3>
                        </div>
                        <span style="background: #e1bee7; padding: 4px 10px; border-radius: 20px; color: #ba68c8; font-size: 11px;">${meal.time || 'Horario flexible'}</span>
                    </div>
                    <div style="background: white; padding: 12px; border-radius: 8px; margin-bottom: 8px;">
                        ${meal.content.replace(/\n/g, '<br>')}
                    </div>
                    ${meal.notes ? `
                    <div style="font-size: 11px; color: #666; padding: 8px; background: rgba(255, 255, 255, 0.7); border-radius: 6px; border-left: 3px solid #ff9800;">
                        <span style="color: #ff9800;">📝</span> ${meal.notes}
                    </div>
                    ` : ''}
                </div>
            `;
        });
        
        return `
            <div style="font-family: 'Poppins', sans-serif; color: #333;">
                <div style="text-align: center; margin-bottom: 25px; padding-bottom: 15px; border-bottom: 2px solid #ba68c8;">
                    <h1 style="color: #ba68c8; margin: 0 0 10px 0; font-size: 20px;">🍎 Luciana Gala - Nutrición</h1>
                    <h2 style="color: #f06292; margin: 0 0 5px 0; font-size: 16px;">${planName}</h2>
                    <p style="margin: 0; color: #666;"><strong>Cliente:</strong> ${clientName}</p>
                    <p style="margin: 0; color: #666;"><strong>Duración:</strong> ${planDuration}</p>
                </div>
                
                <h3 style="color: #ba68c8; margin: 0 0 15px 0; font-size: 14px;">📋 PLAN DE COMIDAS</h3>
                ${mealsHTML}
                
                <div style="margin-top: 30px;">
                    <h3 style="color: #ba68c8; margin: 0 0 15px 0; font-size: 14px;">🥗 DIETA POR DÍAS</h3>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
                        <div style="background: #f9f9f9; border-radius: 10px; padding: 15px;">
                            <h4 style="margin: 0 0 10px 0; color: #f06292; font-size: 13px;">📅 Lunes a Viernes</h4>
                            <p style="margin: 0; font-size: 11px; white-space: pre-line;">${weekdaysText.value.trim() || 'Sin especificar'}</p>
                        </div>
                        <div style="background: #f9f9f9; border-radius: 10px; padding: 15px;">
                            <h4 style="margin: 0 0 10px 0; color: #f06292; font-size: 13px;">📅 Sábado</h4>
                            <p style="margin: 0; font-size: 11px; white-space: pre-line;">${saturdayText.value.trim() || 'Sin especificar'}</p>
                        </div>
                        <div style="background: #f9f9f9; border-radius: 10px; padding: 15px;">
                            <h4 style="margin: 0 0 10px 0; color: #f06292; font-size: 13px;">📅 Domingo</h4>
                            <p style="margin: 0; font-size: 11px; white-space: pre-line;">${sundayText.value.trim() || 'Sin especificar'}</p>
                        </div>
                        <div style="background: #f9f9f9; border-radius: 10px; padding: 15px;">
                            <h4 style="margin: 0 0 10px 0; color: #f06292; font-size: 13px;">💊 Suplementos</h4>
                            <p style="margin: 0; font-size: 11px; white-space: pre-line;">${supplementsText.value.trim() || 'Sin suplementos'}</p>
                        </div>
                    </div>
                </div>
                
                ${generalNotes ? `
                <div style="margin-top: 30px; background: #e8f5e8; border-radius: 10px; padding: 15px; border-left: 4px solid #4caf50;">
                    <h4 style="margin: 0 0 10px 0; color: #4caf50; font-size: 13px;">📋 Notas Generales</h4>
                    <p style="margin: 0; font-size: 11px; white-space: pre-line;">${generalNotes}</p>
                </div>
                ` : ''}
                
                <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #e0e0e0; text-align: center;">
                    <p style="margin: 0 0 5px 0;">_________________________</p>
                    <p style="margin: 0 0 5px 0; font-weight: bold;">Luciana Gala</p>
                    <p style="margin: 0; color: #666;">Personal Trainer - Nutricionista</p>
                    <p style="margin: 0; color: #666;">Contacto: +54 3472 55-8896</p>
                </div>
            </div>
        `;
    }
    
    // ========== ALMACENAMIENTO LOCAL ==========
    
    function saveData() {
        const data = {
            meals: meals,
            weekdays: weekdaysText.value,
            saturday: saturdayText.value,
            sunday: sundayText.value,
            supplements: supplementsText.value,
            clientName: clientNameInput.value,
            planName: planNameInput.value,
            planDuration: planDurationInput.value
        };
        
        try {
            localStorage.setItem('lucianaPlanData', JSON.stringify(data));
        } catch (e) {
            console.error('Error al guardar datos:', e);
        }
    }
    
    function loadSavedData() {
        try {
            const savedData = localStorage.getItem('lucianaPlanData');
            if (savedData) {
                const data = JSON.parse(savedData);
                meals = data.meals || [];
                
                weekdaysText.value = data.weekdays || '';
                saturdayText.value = data.saturday || '';
                sundayText.value = data.sunday || '';
                supplementsText.value = data.supplements || '';
                
                if (data.clientName) clientNameInput.value = data.clientName;
                if (data.planName) planNameInput.value = data.planName;
                if (data.planDuration) planDurationInput.value = data.planDuration;
                
                updateMealsList();
                updateStats();
            }
        } catch (e) {
            console.error('Error al cargar datos:', e);
        }
    }
    
    // ========== AUTO-GUARDADO ==========
    
    // Guardar al cambiar textos
    [weekdaysText, saturdayText, sundayText, supplementsText].forEach(textarea => {
        textarea.addEventListener('input', function() {
            updateStats();
            saveData();
        });
    });
    
    // ========== INICIALIZACIÓN ==========
    
    loadSavedData();
    
    window.addEventListener('beforeunload', saveData);
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (!mealModal.classList.contains('hidden')) closeMealModalFunc();
            if (!clientModal.classList.contains('hidden')) closeClientModalFunc();
            if (!previewSection.classList.contains('hidden')) {
                previewSection.classList.add('hidden');
                document.body.style.overflow = 'auto';
            }
        }
    });
    
    console.log('Sistema de planes de alimentación cargado correctamente');
});