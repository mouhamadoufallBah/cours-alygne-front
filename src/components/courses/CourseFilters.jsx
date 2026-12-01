import { Search } from "lucide-react";
import { Input } from "../ui/input";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../ui/combobox";

const CATEGORIES = [
  { value: "all", label: "Toutes les catégories" },
  { value: "1", label: "Développement Web" },
  { value: "2", label: "Développement Mobile" },
  { value: "3", label: "Data Science" },
  { value: "4", label: "Intelligence Artificielle" },
  { value: "5", label: "Cybersécurité" },
  { value: "6", label: "Cloud Computing" },
  { value: "7", label: "DevOps" },
  { value: "8", label: "Design & UX/UI" },
  { value: "9", label: "Marketing Digital" },
  { value: "10", label: "Business & Entrepreneuriat" },
  { value: "11", label: "Réseaux & Systèmes" },
  { value: "12", label: "Blockchain & Crypto" },
];

export default function CourseFilters({ search, onSearchChange, categoryId, onCategoryChange }) {
  // On trouve l'objet catégorie actuel pour l'afficher
  const selectedCategory = CATEGORIES.find((c) => c.value === String(categoryId));

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-8">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <Input
          placeholder="Rechercher un cours..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="w-full sm:w-[250px]">
        <Combobox
          items={CATEGORIES}
          value={selectedCategory || CATEGORIES[0]}
          onValueChange={(item) => onCategoryChange(item.value)}
          itemToStringValue={(item) => item.label}
        >
          <ComboboxInput placeholder="Sélectionner une catégorie..." />
          <ComboboxContent>
            <ComboboxEmpty>Aucune catégorie trouvée.</ComboboxEmpty>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    </div>
  );
}