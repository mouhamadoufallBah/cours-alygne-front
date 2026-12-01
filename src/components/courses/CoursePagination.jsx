import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function CoursePagination({
  page,
  totalPages = 1,
  perPage = 8,
  onPageChange,
  onPerPageChange,
  disabled = false,
}) {
  const canPrev = page > 1 && !disabled;
  const canNext = page < totalPages && !disabled;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10">
      {/* Sélecteur par page */}
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span>Cours par page</span>
        <Select
          value={String(perPage)}
          onValueChange={(v) => onPerPageChange?.(Number(v))}
          disabled={disabled}
        >
          <SelectTrigger className="w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="4">4</SelectItem>
              <SelectItem value="8">8</SelectItem>
              <SelectItem value="12">12</SelectItem>
              <SelectItem value="24">24</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {/* Indicateur + boutons */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-muted-foreground">
          Page <strong className="text-foreground">{page}</strong> sur{" "}
          <strong className="text-foreground">{totalPages}</strong>
        </span>

        <Pagination className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                aria-disabled={!canPrev}
                className={!canPrev ? "pointer-events-none opacity-50" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  if (canPrev) onPageChange?.(page - 1);
                }}
              />
            </PaginationItem>

            <PaginationItem>
              <PaginationNext
                href="#"
                aria-disabled={!canNext}
                className={!canNext ? "pointer-events-none opacity-50" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  if (canNext) onPageChange?.(page + 1);
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}