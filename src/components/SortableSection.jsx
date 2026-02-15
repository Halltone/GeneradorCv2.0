import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useCvStore } from '../store/useCvStore';
import { translations } from '../translations';
import { Trash2, GripVertical, X } from 'lucide-react'; 

// ⚡ Actualizamos InputField para que respete el tipo de input (date, text, etc)
const InputField = ({ label, placeholder, value, onChange, type = "text", darkMode }) => (
  <div className="flex flex-col gap-1 w-full">
    <label className={`text-[10px] font-bold uppercase tracking-wider ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</label>
    {type === "textarea" ? (
      <textarea placeholder={placeholder} value={value || ''} onChange={onChange} className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent h-20 resize-none transition ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder:text-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400'}`} />
    ) : (
      <input type={type} placeholder={placeholder} value={value || ''} onChange={onChange} className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder:text-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400'}`} />
    )}
  </div>
);

export function SortableSection({ section }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: section.id });
  const { updateSection, updateSectionItem, addSectionItem, removeSection, removeSectionItem, darkMode, language } = useCvStore();
  const t = translations[language];

  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: transform ? 999 : 1 };

  const handleAddItem = () => {
    if (section.type === 'experience') addSectionItem(section.id, { company: '', position: '', startDate: '', endDate: '', description: '' });
    else if (section.type === 'education') addSectionItem(section.id, { institution: '', degree: '', startDate: '', endDate: '' });
    else if (section.type === 'courses') addSectionItem(section.id, { name: '', institution: '', date: '', certification: '' });
    else if (section.type === 'languages') addSectionItem(section.id, { language: '', level: '', certification: '', usage: '' });
    else if (section.type === 'custom') addSectionItem(section.id, {}); // Añade un bloque en blanco para llenar
  };

  const getSectionTitle = () => {
    return section.type === 'custom' ? section.title : (t.sectionTitles?.[section.type] || section.title);
  };

  return (
    <div ref={setNodeRef} style={style} className={`p-5 rounded-2xl shadow-sm border transition-colors relative ${darkMode ? 'bg-gray-800 border-gray-700 hover:border-blue-500' : 'bg-white border-gray-200 hover:border-blue-300'}`}>
      <div className="flex justify-between items-center mb-4">
        <h3 className={`font-bold flex items-center gap-2 w-full ${darkMode ? 'text-white' : 'text-gray-800'}`}>
          <button className={`cursor-grab active:cursor-grabbing p-1 rounded transition-colors ${darkMode ? 'text-gray-500 hover:text-blue-400 hover:bg-gray-700' : 'text-gray-400 hover:text-blue-500 hover:bg-gray-100'}`} {...attributes} {...listeners}>
            <GripVertical size={18} strokeWidth={2} />
          </button>
          <input type="text" value={getSectionTitle()} onChange={(e) => updateSection(section.id, 'title', e.target.value)} className={`font-bold bg-transparent border-b border-transparent focus:outline-none w-full transition ${darkMode ? 'text-white hover:border-gray-600 focus:border-blue-500' : 'text-gray-800 hover:border-gray-300 focus:border-blue-500'}`} placeholder="Escribe un título..." />
        </h3>
        <button onClick={() => removeSection(section.id)} className={`ml-2 p-2 rounded-lg flex-shrink-0 transition-colors ${darkMode ? 'text-red-400 hover:bg-red-900/40 hover:text-red-300' : 'text-red-500 hover:bg-red-50 hover:text-red-600'}`}>
          <Trash2 size={18} strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {section.type === 'summary' && (
          <InputField label={t.sectionTitles.summary} placeholder={t.description} type="textarea" value={section.content} onChange={(e) => updateSection(section.id, 'content', e.target.value)} darkMode={darkMode} />
        )}

        {section.items && section.items.map((item) => (
          <div key={item.id} className={`p-4 pt-8 border rounded-xl flex flex-col gap-3 relative ${darkMode ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50/50 border-gray-100'}`}>
            <button type="button" onClick={() => removeSectionItem(section.id, item.id)} className="absolute top-2 right-2 p-1.5 rounded-md text-red-400 hover:bg-red-100 hover:text-red-600 transition z-10">
              <X size={16} strokeWidth={2} />
            </button>
            
            {section.type === 'experience' && (
              <>
                <div className="flex gap-2">
                  <InputField label={t.company} placeholder={t.company} value={item.company} onChange={(e) => updateSectionItem(section.id, item.id, 'company', e.target.value)} darkMode={darkMode} />
                  <InputField label={t.position} placeholder={t.position} value={item.position} onChange={(e) => updateSectionItem(section.id, item.id, 'position', e.target.value)} darkMode={darkMode} />
                </div>
                <div className="flex gap-2">
                  <InputField label={t.startDate} placeholder={t.startDate} value={item.startDate} onChange={(e) => updateSectionItem(section.id, item.id, 'startDate', e.target.value)} darkMode={darkMode} />
                  <InputField label={t.endDate} placeholder={t.endDate} value={item.endDate} onChange={(e) => updateSectionItem(section.id, item.id, 'endDate', e.target.value)} darkMode={darkMode} />
                </div>
                <InputField label={t.description} placeholder={t.description} type="textarea" value={item.description} onChange={(e) => updateSectionItem(section.id, item.id, 'description', e.target.value)} darkMode={darkMode} />
              </>
            )}

            {section.type === 'education' && (
              <>
                <InputField label={t.institution} placeholder={t.institution} value={item.institution} onChange={(e) => updateSectionItem(section.id, item.id, 'institution', e.target.value)} darkMode={darkMode} />
                <InputField label={t.degree} placeholder={t.degree} value={item.degree} onChange={(e) => updateSectionItem(section.id, item.id, 'degree', e.target.value)} darkMode={darkMode} />
                <div className="flex gap-2">
                  <InputField label={t.startDate} placeholder={t.startDate} value={item.startDate} onChange={(e) => updateSectionItem(section.id, item.id, 'startDate', e.target.value)} darkMode={darkMode} />
                  <InputField label={t.endDate} placeholder={t.endDate} value={item.endDate} onChange={(e) => updateSectionItem(section.id, item.id, 'endDate', e.target.value)} darkMode={darkMode} />
                </div>
              </>
            )}

            {section.type === 'courses' && (
              <>
                <InputField label={t.courseName} placeholder={t.courseName} value={item.name} onChange={(e) => updateSectionItem(section.id, item.id, 'name', e.target.value)} darkMode={darkMode} />
                <InputField label={t.institution} placeholder={t.institution} value={item.institution} onChange={(e) => updateSectionItem(section.id, item.id, 'institution', e.target.value)} darkMode={darkMode} />
                <div className="flex gap-2">
                  <InputField label={t.date} placeholder={t.date} value={item.date} onChange={(e) => updateSectionItem(section.id, item.id, 'date', e.target.value)} darkMode={darkMode} />
                  <InputField label={t.certification} placeholder={t.certification} value={item.certification} onChange={(e) => updateSectionItem(section.id, item.id, 'certification', e.target.value)} darkMode={darkMode} />
                </div>
              </>
            )}

            {/* ⚡ LOS INPUTS DINÁMICOS DE TU SECCIÓN PERSONALIZADA */}
            {section.type === 'custom' && section.customFields && (
              <div className="flex flex-col gap-3">
                {section.customFields.map((field) => (
                  <InputField 
                    key={field.id}
                    label={field.label} 
                    placeholder={`Escribe ${field.label.toLowerCase()}...`}
                    type={field.type} // Soporta text, date, textarea...
                    value={item[field.id]} 
                    onChange={(e) => updateSectionItem(section.id, item.id, field.id, e.target.value)} 
                    darkMode={darkMode} 
                  />
                ))}
              </div>
            )}

            {section.type === 'skills' && (
               // ... Tu código de skills (Se mantiene igual) ...
              <>
                <InputField label={t.category} value={item.category} onChange={(e) => updateSectionItem(section.id, item.id, 'category', e.target.value)} darkMode={darkMode} />
                <div className="mt-2">
                  <label className={`text-[10px] font-bold uppercase tracking-wider ml-1 mb-2 block ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.addItem}</label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {item.skills && item.skills.map((skill, index) => (
                      <span key={index} className={`px-2.5 py-1 rounded border text-xs font-semibold flex items-center gap-1 ${darkMode ? 'bg-gray-700 text-gray-200 border-gray-600' : 'bg-slate-100 text-slate-700 border-slate-300'}`}>
                        {skill}
                        <button type="button" onClick={() => { const newSkills = item.skills.filter((_, i) => i !== index); updateSectionItem(section.id, item.id, 'skills', newSkills); }} className={`font-bold ml-1 transition pb-0.5 ${darkMode ? 'text-gray-500 hover:text-gray-200' : 'text-slate-400 hover:text-slate-800'}`}>×</button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input type="text" placeholder={t.skillsPlaceholder} className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder:text-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400'}`}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const val = e.target.value.trim(); if (val) { updateSectionItem(section.id, item.id, 'skills', [...(item.skills || []), val]); e.target.value = ''; } } }} />
                    <button type="button" onClick={(e) => { const input = e.target.previousSibling; const val = input.value.trim(); if (val) { updateSectionItem(section.id, item.id, 'skills', [...(item.skills || []), val]); input.value = ''; } }} className={`px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${darkMode ? 'bg-gray-700 border border-gray-600 text-gray-200 hover:bg-gray-600' : 'bg-gray-100 border border-gray-300 text-gray-700 hover:bg-gray-200'}`}>
                      {t.addItem}
                    </button>
                  </div>
                </div>
              </>
            )}

            {section.type === 'languages' && (
               // ... Tu código de idiomas (Se mantiene igual) ...
              <>
                <div className="flex gap-2">
                  <InputField label={t.language} placeholder={t.language} value={item.language} onChange={(e) => updateSectionItem(section.id, item.id, 'language', e.target.value)} darkMode={darkMode} />
                  <InputField label={t.level} placeholder={t.level} value={item.level} onChange={(e) => updateSectionItem(section.id, item.id, 'level', e.target.value)} darkMode={darkMode} />
                </div>
                <div className="flex gap-2">
                  <InputField label={t.certification} placeholder={t.certification} value={item.certification} onChange={(e) => updateSectionItem(section.id, item.id, 'certification', e.target.value)} darkMode={darkMode} />
                  <InputField label={t.usage} placeholder={t.usage} value={item.usage} onChange={(e) => updateSectionItem(section.id, item.id, 'usage', e.target.value)} darkMode={darkMode} />
                </div>
              </>
            )}
          </div>
        ))}

        {section.items && section.type !== 'skills' && (
          <button type="button" onClick={handleAddItem} className={`mt-2 w-full py-2 border border-dashed rounded-lg text-sm font-medium transition ${darkMode ? 'border-gray-600 text-gray-400 hover:bg-gray-700 hover:border-blue-500 hover:text-blue-400' : 'border-gray-300 text-gray-500 hover:bg-gray-50 hover:border-blue-400 hover:text-blue-600'}`}>
            + {t.addItem}
          </button>
        )}
      </div>
    </div>
  );
}