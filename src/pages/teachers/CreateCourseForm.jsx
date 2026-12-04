import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, ArrowLeft, CheckCircle2, Plus, Trash2, FileText, Clock } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = [
  { id: 1, label: "Développement Web" },
  { id: 2, label: "Développement Mobile" },
  { id: 3, label: "Data Science" },
  { id: 4, label: "Intelligence Artificielle" },
  { id: 5, label: "Cybersécurité" },
  { id: 6, label: "Cloud Computing" },
  { id: 7, label: "DevOps" },
  { id: 8, label: "Design & UX/UI" },
  { id: 9, label: "Marketing Digital" },
  { id: 10, label: "Business & Entrepreneuriat" },
  { id: 11, label: "Réseaux & Systèmes" },
  { id: 12, label: "Blockchain & Crypto" },
];

export default function CreateCourseForm() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    imageUrl: "https://placehold.co/600x400",
    categoryId: "",
    modules: [],
  });

  const nextStep = () => setStep((s) => s + 1);
  const prevStep = () => setStep((s) => s - 1);

  // --- GESTION DES CHAPITRES ---
  const addModule = () => {
    setFormData({
      ...formData,
      modules: [...formData.modules, { titre: "", lessons: [] }],
    });
  };

  const updateModuleTitle = (index, titre) => {
    const newModules = [...formData.modules];
    newModules[index].titre = titre;
    setFormData({ ...formData, modules: newModules });
  };

  const removeModule = (index) => {
    const newModules = formData.modules.filter((_, i) => i !== index);
    setFormData({ ...formData, modules: newModules });
  };

  // --- GESTION DES LEÇONS (SANS MEDIA) ---
  const addLesson = (moduleIndex) => {
    const newModules = [...formData.modules];
    newModules[moduleIndex].lessons.push({ titre: "", contenu: "", duree: "10" });
    setFormData({ ...formData, modules: newModules });
  };

  const updateLesson = (moduleIndex, lessonIndex, field, value) => {
    const newModules = [...formData.modules];
    newModules[moduleIndex].lessons[lessonIndex][field] = value;
    setFormData({ ...formData, modules: newModules });
  };

  const removeLesson = (moduleIndex, lessonIndex) => {
    const newModules = [...formData.modules];
    newModules[moduleIndex].lessons = newModules[moduleIndex].lessons.filter((_, i) => i !== lessonIndex);
    setFormData({ ...formData, modules: newModules });
  };

  // --- SOUMISSION ---
  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { data: courseRes } = await api.post("/courses", {
        titre: formData.titre,
        description: formData.description,
        imageUrl: formData.imageUrl,
        categoryId: Number(formData.categoryId),
      });

      const courseId = courseRes.data.id;

      for (const module of formData.modules) {
        if (!module.titre) continue;

        const { data: modRes } = await api.post(`/courses/${courseId}/modules`, {
          titre: module.titre,
        });

        const moduleId = modRes.data.id;

        for (const lesson of module.lessons) {
          if (!lesson.titre) continue;
          await api.post(`/courses/modules/${moduleId}/lessons`, {
            titre: lesson.titre,
            contenu: lesson.contenu, // 👈 Seul le texte est envoyé
            duree: lesson.duree ? Number(lesson.duree) : null,
          });
        }

        // eslint-disable-next-line no-unused-vars
        const { data: pubRes } = await api.post(`/courses/${courseId}/publish`, {          
          id: module.titre,
        });

      }



      toast.success("Cours créé avec succès !");
      navigate("/teacher");
    } catch (error) {
      toast.error("Erreur lors de la création du cours.", {
        description: error.response?.data?.error?.message || "Une erreur inattendue est survenue.",
      });

      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col">

      {/* Barre de progression (Pleine largeur) */}
      <div className="w-full bg-background border-b px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 w-full h-1 bg-muted -z-10 rounded-full" />
          {[1, 2, 3].map((num) => (
            <div
              key={num}
              className={`flex items-center justify-center w-12 h-12 rounded-full font-bold text-lg transition-all duration-300 border-4 border-background ${step >= num ? "bg-primary text-primary-foreground scale-110 shadow-md" : "bg-muted text-muted-foreground"
                }`}
            >
              {num}
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto flex justify-between mt-2 px-2 text-sm font-medium text-muted-foreground">
          <span>Présentation</span>
          <span>Contenu</span>
          <span>Publication</span>
        </div>
      </div>

      {/* Contenu principal (Pleine hauteur) */}
      <div className="flex-1 bg-muted/10 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto h-full">

          {/* ÉTAPE 1 : Présentation */}
          {step === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-right-8">
              <div className="lg:col-span-2 space-y-8 bg-background p-8 rounded-2xl shadow-sm border">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Informations générales</h2>
                  <p className="text-muted-foreground">Donnez une identité forte à votre cours.</p>
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-semibold">Titre du cours</Label>
                  <Input className="h-14 text-xl font-medium" placeholder="Ex: Maîtriser React de A à Z" value={formData.titre} onChange={(e) => setFormData({ ...formData, titre: e.target.value })} />
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-semibold">Description</Label>
                  <Textarea className="min-h-[250px] text-base resize-none" placeholder="De quoi va parler ce cours ?" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                </div>
              </div>

              <div className="space-y-8">
                <div className="bg-background p-8 rounded-2xl shadow-sm border space-y-6">
                  <div className="space-y-3">
                    <Label className="text-base font-semibold">Catégorie</Label>
                    <select className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-2 text-base" value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}>
                      <option value="">Sélectionner une catégorie</option>
                      {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-base font-semibold">Image de couverture (URL)</Label>
                    <Input placeholder="https://..." value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} />
                    <div className="mt-2 w-full aspect-video border-2 border-dashed rounded-xl bg-muted/30 flex items-center justify-center overflow-hidden">
                      {formData.imageUrl && <img src={formData.imageUrl} alt="Aperçu" className="w-full h-full object-cover" />}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ÉTAPE 2 : Contenu (Chapitres & Leçons) */}
          {step === 2 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8">

              <div className="flex items-center justify-between bg-background p-6 rounded-2xl shadow-sm border">
                <div>
                  <h2 className="text-3xl font-bold mb-1">Plan du cours</h2>
                  <p className="text-muted-foreground">Structurez votre contenu en chapitres et leçons.</p>
                </div>
                <Button onClick={addModule} size="lg" className="gap-2 h-12">
                  <Plus size={20} /> Ajouter un chapitre
                </Button>
              </div>

              <div className="space-y-8">
                {formData.modules.map((mod, modIndex) => (
                  <div key={modIndex} className="bg-background border rounded-2xl shadow-sm overflow-hidden">

                    {/* Header Chapitre */}
                    <div className="bg-muted/50 px-6 py-4 flex items-center gap-4 border-b">
                      <div className="bg-primary text-primary-foreground h-10 w-10 rounded-lg flex items-center justify-center font-bold text-lg">
                        {modIndex + 1}
                      </div>
                      <Input
                        placeholder="Titre du chapitre"
                        value={mod.titre}
                        onChange={(e) => updateModuleTitle(modIndex, e.target.value)}
                        className="font-bold text-xl bg-transparent border-none shadow-none focus-visible:ring-0 px-0"
                      />
                      <Button variant="ghost" size="icon" onClick={() => removeModule(modIndex)} className="text-muted-foreground hover:text-destructive">
                        <Trash2 size={20} />
                      </Button>
                    </div>

                    {/* Leçons */}
                    <div className="p-6 space-y-6">
                      {mod.lessons.map((lesson, lessonIndex) => (
                        <div key={lessonIndex} className="relative pl-8 border-l-2 border-muted">
                          <div className="absolute -left-[11px] top-0 h-5 w-5 rounded-full bg-background border-4 border-primary" />

                          <div className="bg-muted/10 border rounded-xl p-6 space-y-5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3 flex-1">
                                <FileText size={22} className="text-primary" />
                                <Input
                                  placeholder="Titre de la leçon"
                                  value={lesson.titre}
                                  onChange={(e) => updateLesson(modIndex, lessonIndex, "titre", e.target.value)}
                                  className="font-semibold text-lg bg-transparent border-none shadow-none focus-visible:ring-0 px-0 flex-1"
                                />
                              </div>
                              <Button variant="ghost" size="sm" onClick={() => removeLesson(modIndex, lessonIndex)} className="text-muted-foreground hover:text-destructive">
                                <Trash2 size={18} /> Supprimer
                              </Button>
                            </div>

                            {/* Contenu Texte uniquement */}
                            <Textarea
                              placeholder="Rédigez le contenu de votre leçon ici..."
                              value={lesson.contenu}
                              onChange={(e) => updateLesson(modIndex, lessonIndex, "contenu", e.target.value)}
                              className="min-h-[150px] bg-background resize-y"
                            />

                            {/* Durée */}
                            <div className="flex items-center gap-3 pt-4 border-t">
                              <Clock size={18} className="text-muted-foreground" />
                              <span className="text-sm font-medium">Temps de lecture :</span>
                              <Input
                                type="number"
                                value={lesson.duree}
                                onChange={(e) => updateLesson(modIndex, lessonIndex, "duree", e.target.value)}
                                className="h-9 w-24 text-center bg-background"
                              />
                              <span className="text-sm text-muted-foreground">min</span>
                            </div>
                          </div>
                        </div>
                      ))}

                      <Button variant="outline" onClick={() => addLesson(modIndex)} className="w-full h-14 border-dashed border-2 text-muted-foreground hover:text-primary hover:border-primary hover:bg-primary/5 transition-all gap-2">
                        <Plus size={20} /> Ajouter une leçon à ce chapitre
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ÉTAPE 3 : Récapitulatif */}
          {step === 3 && (
            <div className="max-w-4xl mx-auto text-center animate-in fade-in zoom-in-95 py-12">
              <div className="mx-auto w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-8 shadow-sm">
                <CheckCircle2 size={48} />
              </div>
              <h2 className="text-4xl font-bold mb-4">Prêt à publier !</h2>

              <div className="grid grid-cols-2 gap-6 text-left border rounded-2xl p-8 bg-background shadow-sm mt-8">
                <div className="col-span-2">
                  <p className="text-sm font-medium text-muted-foreground mb-1">Titre du cours</p>
                  <p className="text-2xl font-bold">{formData.titre}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Catégorie</p>
                  <p className="text-lg font-medium">{CATEGORIES.find(c => c.id === Number(formData.categoryId))?.label}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Structure</p>
                  <p className="text-lg font-medium">{formData.modules.length} chapitres • {formData.modules.reduce((acc, m) => acc + m.lessons.length, 0)} leçons</p>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Footer Navigation (Fixe) */}
      <div className="bg-background border-t px-8 py-4 sticky bottom-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Button variant="outline" size="lg" onClick={prevStep} disabled={step === 1} className="gap-2">
            <ArrowLeft size={18} /> Retour
          </Button>

          {step < 3 ? (
            <Button size="lg" onClick={nextStep} disabled={(step === 1 && (!formData.titre || !formData.categoryId))} className="gap-2">
              Continuer <ArrowRight size={18} />
            </Button>
          ) : (
            <Button size="lg" onClick={handleSubmit} disabled={loading} className="gap-2 px-8">
              {loading ? "Publication en cours..." : "Publier le cours"} <CheckCircle2 size={18} />
            </Button>
          )}
        </div>
      </div>

    </div>
  );
}