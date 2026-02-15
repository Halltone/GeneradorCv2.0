import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useCvStore } from './store/useCvStore';
import { SortableSection } from './components/SortableSection';
import { useRef, useState } from 'react';
import { translations } from './translations';
import { useReactToPrint } from 'react-to-print';
import { Trash, Download, Import, FilePlusCorner, PlusCircle, Image as ImageIcon, X, Plus } from 'lucide-react';

function App() {
  const { cvData, darkMode, toggleDarkMode, language, setLanguage, updatePersonalInfo, reorderSections, importJson, clearCv, addSection } = useCvStore();
  const t = translations[language]; 

  const [photo, setPhoto] = useState(null);
  const [photoShape, setPhotoShape] = useState('square'); 

  // ⚡ MODAL BUILDER: Estado para la creación de secciones dinámicas
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [builderTitle, setBuilderTitle] = useState('');
  const [builderFields, setBuilderFields] = useState([
    { id: 'f_1', label: 'Título o Nombre', type: 'text' } // Un campo por defecto
  ]);

  const handleAddField = () => {
    setBuilderFields([...builderFields, { id: `f_${Date.now()}`, label: 'Nuevo Campo', type: 'text' }]);
  };

  const handleUpdateField = (id, key, value) => {
    setBuilderFields(builderFields.map(f => f.id === id ? { ...f, [key]: value } : f));
  };

  const handleRemoveField = (id) => {
    setBuilderFields(builderFields.filter(f => f.id !== id));
  };

  const handleSaveCustomSection = () => {
    if (!builderTitle.trim()) { alert("Dale un título a tu sección."); return; }
    if (builderFields.length === 0) { alert("Añade al menos un campo a tu sección."); return; }
    
    addSection({ title: builderTitle, fields: builderFields });
    setIsModalOpen(false);
    setBuilderTitle('');
    setBuilderFields([{ id: 'f_1', label: 'Título o Nombre', type: 'text' }]); // Reset
  };

  // Resto de funciones (Fotos, Drag, Print, etc.)
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) setPhoto(URL.createObjectURL(file));
  };
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) reorderSections(active.id, over.id);
  };
  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(cvData, null, 2));
    const a = document.createElement('a');
    a.href = dataStr; a.download = "mi_cv_config.json";
    document.body.appendChild(a); a.click(); a.remove();
  };
  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    contentRef: componentRef, documentTitle: `CV_${cvData.personalInfo.fullName || 'Exportado'}`
  });
  const handleImportJson = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsText(file, "UTF-8");
    reader.onload = e => {
      try { importJson(JSON.parse(e.target.result)); } 
      catch { alert("Error al leer el JSON"); }
    };
  };
  const handleClear = () => {
    if (window.confirm("¿Borrar todo el contenido?")) clearCv();
  };

  return (
    <div className={`min-h-screen flex relative ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
      
      {/* ⚡ LA VENTANA EMERGENTE (CONSTRUCTOR) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className={`w-full max-w-lg p-6 rounded-2xl shadow-2xl ${darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Diseña tu Sección</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-red-500"><X size={24} /></button>
            </div>
            
            <div className="flex flex-col gap-5">
              <div>
                <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Título de la Sección</label>
                <input 
                  type="text" placeholder="Ej. Proyectos Personales, Logros..." value={builderTitle} 
                  onChange={(e) => setBuilderTitle(e.target.value)}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-300'}`}
                />
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-sm font-semibold">Casillas / Campos a rellenar</p>
                  <button onClick={handleAddField} className="text-xs flex items-center gap-1 text-blue-600 font-bold hover:text-blue-800 bg-blue-50 px-2 py-1 rounded">
                    <Plus size={14} /> Añadir
                  </button>
                </div>
                
                <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
                  {builderFields.map((field, index) => (
                    <div key={field.id} className={`flex gap-2 items-center p-3 rounded-xl border ${darkMode ? 'border-gray-600 bg-gray-700/50' : 'border-gray-200 bg-gray-50'}`}>
                      <div className="flex-1">
                        <input 
                          type="text" placeholder="Nombre de la casilla (Ej. Rol)" value={field.label}
                          onChange={(e) => handleUpdateField(field.id, 'label', e.target.value)}
                          className={`w-full text-sm px-2 py-1.5 border-b focus:border-blue-500 outline-none bg-transparent ${darkMode ? 'border-gray-500' : 'border-gray-300'}`}
                        />
                      </div>
                      <select 
                        value={field.type} onChange={(e) => handleUpdateField(field.id, 'type', e.target.value)}
                        className={`text-xs px-2 py-2 rounded-lg outline-none cursor-pointer border ${darkMode ? 'bg-gray-600 border-gray-500' : 'bg-white border-gray-300'}`}
                      >
                        <option value="text">Texto corto</option>
                        <option value="textarea">Texto largo (Descripción)</option>
                        <option value="date">Fecha / Calendario</option>
                      </select>
                      <button onClick={() => handleRemoveField(field.id)} className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded" disabled={builderFields.length === 1}>
                        <Trash size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button onClick={handleSaveCustomSection} className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-blue-500/30">
                Crear Sección y Empezar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🛠️ PANEL IZQUIERDO: Editor */}
      <aside className={`w-1/3 p-6 h-screen overflow-y-auto border-r flex flex-col gap-6 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className={`text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-gray-800'}`}>{t.editorTitle}</h2>
            <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.editorSubtitle}</p>
          </div>
          <div className="flex gap-2">
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className={`p-2 rounded-lg transition text-sm font-medium ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-gray-100 text-gray-700 border-gray-300'}`}>
              <option value="es">🇪🇸 ES</option><option value="en">🇺🇸 EN</option><option value="pt">🇧🇷 PT</option>
            </select>
            <button onClick={toggleDarkMode} className={`p-2 rounded-lg transition ${darkMode ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        <div className={`p-2 rounded-2xl shadow-sm border flex gap-2 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
          <button onClick={() => handlePrint()} className="flex-1 bg-blue-600 text-white py-3 rounded-xl text-xl hover:bg-blue-700 transition flex items-center justify-center"><Download size={20} strokeWidth={1.5} /></button>
          <button onClick={handleExportJson} className={`flex-1 py-3 rounded-xl text-xl transition flex items-center justify-center ${darkMode ? 'bg-gray-600 text-gray-200 hover:bg-gray-500' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Import size={20} strokeWidth={1.5} /></button>
          <label className={`flex-1 py-3 rounded-xl text-xl transition cursor-pointer flex items-center justify-center ${darkMode ? 'bg-gray-600 text-gray-200 hover:bg-gray-500' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            <FilePlusCorner size={20} strokeWidth={1.5} /> <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
          </label>
          <button onClick={handleClear} className={`flex-1 py-3 rounded-xl text-xl transition flex items-center justify-center ${darkMode ? 'bg-red-900 text-red-300 hover:bg-red-800' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}><Trash size={20} strokeWidth={1.5} /></button>
        </div>

        <div className="flex flex-col gap-4">
          <div className={`p-5 rounded-2xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-200'}`}>
            <h3 className={`font-bold mb-3 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>{t.personalInfoTitle}</h3>
            <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600">
              <label className={`cursor-pointer flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${darkMode ? 'bg-gray-600 text-white hover:bg-gray-500' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'}`}>
                <ImageIcon size={18} /><span>{t.uploadPhoto}</span><input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              {photo && (
                <select value={photoShape} onChange={(e) => setPhotoShape(e.target.value)} className={`px-3 py-2 border rounded-lg text-sm outline-none transition ${darkMode ? 'bg-gray-600 text-white border-gray-500 focus:ring-blue-500' : 'bg-white text-gray-700 border-gray-300 focus:ring-blue-500'}`}>
                  <option value="square">{t.shapeSquare}</option><option value="circle">{t.shapeCircle}</option>
                </select>
              )}
            </div>
            <div className="flex flex-col gap-3">
              <input type="text" placeholder={t.fullName} value={cvData.personalInfo.fullName} onChange={(e) => updatePersonalInfo('fullName', e.target.value)} className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'}`} />
              <input type="text" placeholder={t.jobTitle} value={cvData.personalInfo.jobTitle} onChange={(e) => updatePersonalInfo('jobTitle', e.target.value)} className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'}`} />
              <div className="grid grid-cols-2 gap-3">
                <input type="email" placeholder={t.email} value={cvData.personalInfo.email} onChange={(e) => updatePersonalInfo('email', e.target.value)} className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'}`} />
                <input type="text" placeholder={t.phone} value={cvData.personalInfo.phone} onChange={(e) => updatePersonalInfo('phone', e.target.value)} className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'}`} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder={t.linkedin} value={cvData.personalInfo.linkedin} onChange={(e) => updatePersonalInfo('linkedin', e.target.value)} className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'}`} />
                <input type="text" placeholder={t.github} value={cvData.personalInfo.github} onChange={(e) => updatePersonalInfo('github', e.target.value)} className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'}`} />
              </div>
              <input type="text" placeholder={t.location} value={cvData.personalInfo.address} onChange={(e) => updatePersonalInfo('address', e.target.value)} className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'}`} />
            </div>
          </div>

          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={cvData.sections} strategy={verticalListSortingStrategy}>
              {cvData.sections.map((section) => (
                <SortableSection key={section.id} section={section} />
              ))}
            </SortableContext>
          </DndContext>

          {/* Abre el nuevo Modal Mágico */}
          <button onClick={() => setIsModalOpen(true)} className={`border-2 border-dashed py-4 rounded-2xl font-medium transition flex items-center justify-center gap-2 ${darkMode ? 'border-gray-600 text-gray-400 hover:bg-gray-700 hover:border-blue-500 hover:text-blue-400' : 'border-gray-300 text-gray-500 hover:bg-gray-50 hover:border-blue-400 hover:text-blue-500'}`}>
            <PlusCircle size={20} /> {t.addSection}
          </button>
        </div>
      </aside>

      {/* 📄 PANEL DERECHO: Vista Previa */}
      <main className="w-2/3 p-8 h-screen overflow-y-auto flex justify-center bg-gray-200 print:bg-white print:w-full print:h-auto print:p-0">
        <div ref={componentRef} className="bg-white w-full max-w-[210mm] min-h-[297mm] shadow-2xl p-10 print:shadow-none print:max-w-full print:m-0">
          <header className="border-b-2 border-gray-800 pb-4 mb-6 flex justify-between items-start">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gray-900 uppercase tracking-tighter">{cvData.personalInfo.fullName || "TU NOMBRE"}</h1>
              {cvData.personalInfo.jobTitle && <p className="text-xl font-semibold text-black-700 mt-1 uppercase tracking-wide">{cvData.personalInfo.jobTitle}</p>}
              <div className="text-gray-600 mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm font-medium items-center">
                {cvData.personalInfo.email && <span>{cvData.personalInfo.email}</span>}
                {cvData.personalInfo.phone && (<><span className="text-gray-300 font-normal">|</span><span>{cvData.personalInfo.phone}</span></>)}
                {cvData.personalInfo.address && (<><span className="text-gray-300 font-normal">|</span><span>{cvData.personalInfo.address}</span></>)}
                {cvData.personalInfo.linkedin && (<><span className="text-gray-300 font-normal">|</span><span className="text-blue-600">in/{cvData.personalInfo.linkedin}</span></>)}
                {cvData.personalInfo.github && (<><span className="text-gray-300 font-normal">|</span><span className="text-blue-600">github.com/{cvData.personalInfo.github}</span></>)}
              </div>
            </div>
            {photo && <div className="ml-6 flex-shrink-0"><img src={photo} alt="Perfil" className={`w-28 h-28 object-cover border-2 border-gray-200 shadow-sm ${photoShape === 'circle' ? 'rounded-full' : 'rounded-lg'}`} /></div>}
          </header>
            
          <div>
            {cvData.sections.map((section) => (
              <section key={section.id} className="mb-6">
                
                {/* ⚡ BUG ARREGLADO: El título SIEMPRE se refleja correctamente en la vista previa */}
                <h3 className="text-lg font-bold text-gray-800 uppercase border-b border-gray-300 mb-3 pb-1">
                  {section.type === 'custom' ? section.title : (t.sectionTitles?.[section.type] || section.title)}
                </h3>
                  
                {section.type === 'summary' && <p className="text-gray-700 text-sm leading-relaxed mb-4">{section.content}</p>}
                  
                {(section.type === 'experience' || section.type === 'education') && section.items?.map((item) => (
                  <div key={item.id} className="mb-4">
                    <div className="flex justify-between items-baseline">
                      <h4 className="font-semibold text-gray-800">{item.position || item.degree} {item.company || item.institution ? `en ${item.company || item.institution}` : ''}</h4>
                      <span className="text-xs text-gray-500 font-medium">{item.startDate} {item.endDate ? `- ${item.endDate}` : ''}</span>
                    </div>
                    {item.description && <p className="text-sm text-gray-600 mt-1">{item.description}</p>}
                  </div>
                ))}

                {/* ⚡ LA MAGIA DE TU GENERADOR: Renderiza exactamente lo que construiste */}
                {section.type === 'custom' && section.items?.map((item) => (
                  <div key={item.id} className="mb-4">
                    {section.customFields?.map((field, index) => {
                      if (!item[field.id]) return null;
                      
                      // Damos un formato bonito dependiendo del tipo de dato y posición
                      if (index === 0) return <h4 key={field.id} className="font-semibold text-gray-800">{item[field.id]}</h4>;
                      if (field.type === 'date') return <span key={field.id} className="text-xs text-gray-500 font-medium block">{item[field.id]}</span>;
                      if (field.type === 'textarea') return <p key={field.id} className="text-sm text-gray-600 mt-1 leading-relaxed whitespace-pre-wrap">{item[field.id]}</p>;
                      
                      return <p key={field.id} className="text-sm text-gray-700">{item[field.id]}</p>;
                    })}
                  </div>
                ))}

                {section.type === 'courses' && section.items?.map((item) => (
                  <div key={item.id} className="mb-3">
                    <div className="flex justify-between items-baseline">
                      <h4 className="font-semibold text-gray-800">{item.name}</h4><span className="text-xs text-gray-500">{item.date}</span>
                    </div>
                    <p className="text-sm text-gray-600">{item.institution} {item.certification && `- Certificado: ${item.certification}`}</p>
                  </div>
                ))}

                {section.type === 'skills' && (
                  <div className="grid grid-cols-2 gap-4">
                    {section.items?.map((item) => (
                      <div key={item.id}>
                        <h4 className="font-semibold text-sm text-gray-800 border-b border-gray-200 mb-2 pb-1">{item.category}</h4>
                        <p className="text-sm text-gray-600">{item.skills && item.skills.length > 0 ? item.skills.join(', ') : 'Ninguna habilidad agregada.'}</p>
                      </div>
                    ))}
                  </div>
                )}
        
                {section.type === 'languages' && (
                  <ul className="list-disc pl-5">
                    {section.items?.map((item) => (
                      <li key={item.id} className="text-sm text-gray-700 mb-1">
                        <span className="font-semibold">{item.language}</span> {item.level} {item.certification && ` (${item.certification})`} {item.usage && ` [${item.usage}]`}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;