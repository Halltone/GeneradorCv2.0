import { create } from 'zustand';
import { arrayMove } from '@dnd-kit/sortable';

const initialCvData = {
  personalInfo: { jobTitle: "", fullName: "", phone: "", email: "", address: "", linkedin: "", github: "" },
  sections: [
    { id: "sec-perfil-1", type: "summary", title: "Perfil profesional", content: "" },
    {
      id: "sec-exp-2", type: "experience", title: "Experiencia laboral",
      items: [{ id: "exp-1", company: "", position: "", startDate: "", endDate: "", description: "" }]
    },
    {
      id: "sec-edu-3", type: "education", title: "Educación",
      items: [{ id: "edu-1", institution: "", degree: "", startDate: "", endDate: "" }]
    },
    {
      id: "sec-courses-4", type: "courses", title: "Cursos",
      items: [{ id: "course-1", name: "", institution: "", date: "", certification: "" }]
    },
    {
      id: "sec-skills-5", type: "skills", title: "Habilidades",
      items: [
        { id: "skill-1", category: "Hard Skills (Técnicas)", skills: [] },
        { id: "skill-2", category: "Soft Skills (Blandas)", skills: [] }
      ]
    },
    {
      id: "sec-lang-6", type: "languages", title: "Idiomas",
      items: [{ id: "lang-1", language: "", level: "", certification: "", usage: "" }]
    }
  ]
};

export const useCvStore = create((set) => ({
  cvData: initialCvData,
  darkMode: false,
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
  language: 'es',
  setLanguage: (lang) => set({ language: lang }),
  
  updatePersonalInfo: (field, value) => set((state) => ({
    cvData: { ...state.cvData, personalInfo: { ...state.cvData.personalInfo, [field]: value } }
  })),

  reorderSections: (activeId, overId) => set((state) => {
    const oldIndex = state.cvData.sections.findIndex((s) => s.id === activeId);
    const newIndex = state.cvData.sections.findIndex((s) => s.id === overId);
    return { cvData: { ...state.cvData, sections: arrayMove(state.cvData.sections, oldIndex, newIndex) } };
  }),

  updateSection: (sectionId, field, value) => set((state) => ({
    cvData: { ...state.cvData, sections: state.cvData.sections.map(section => 
      section.id === sectionId ? { ...section, [field]: value } : section 
    ) }
  })),

  updateSectionItem: (sectionId, itemId, field, value) => set((state) => ({
    cvData: { ...state.cvData, sections: state.cvData.sections.map(section => {
        if (section.id === sectionId) {
          return { ...section, items: section.items.map(item => 
            item.id === itemId ? { ...item, [field]: value } : item 
          ) };
        }
        return section;
      })
    }
  })),

  // ⚡ Modificado para que las secciones Custom agreguen items en blanco dinámicamente
  addSectionItem: (sectionId, newItem = {}) => set((state) => ({
    cvData: { ...state.cvData, sections: state.cvData.sections.map(section => {
        if (section.id === sectionId) {
          return { ...section, items: [...(section.items || []), { id: `item-${Date.now()}`, ...newItem }] };
        }
        return section;
      })
    }
  })),

  removeSectionItem: (sectionId, itemId) => set((state) => ({
    cvData: { ...state.cvData, sections: state.cvData.sections.map(section => {
        if (section.id === sectionId) {
          return { ...section, items: section.items.filter(item => item.id !== itemId) };
        }
        return section;
      })
    }
  })),

  // ⚡ SECCIÓN CREADORA: Recibe el título y los campos personalizados
  addSection: (config) => set((state) => {
    const newSection = {
      id: `sec-custom-${Date.now()}`,
      type: "custom", 
      title: config.title || "Nueva Sección",
      customFields: config.fields, // Guardamos los inputs que elegiste
      content: "",
      items: [{ id: `item-${Date.now()}` }] // Inicia con un bloque vacío listo para llenar
    };
    return { cvData: { ...state.cvData, sections: [...state.cvData.sections, newSection] } };
  }),

  removeSection: (sectionId) => set((state) => ({
    cvData: { ...state.cvData, sections: state.cvData.sections.filter(section => section.id !== sectionId) }
  })),

  importJson: (newData) => set({ cvData: newData }),
  clearCv: () => set({ cvData: initialCvData })
}));