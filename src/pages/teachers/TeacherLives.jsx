import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Video, PlusCircle, Play, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TeacherLives() {
  const navigate = useNavigate();
  // Faux lives pour tester l'interface
  const [lives] = useState([
    { id: 1, titre: "Live de présentation", slug: "live-1", status: "scheduled", date: "Aujourd'hui à 14h00" },
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mes Lives</h1>
          <p className="text-muted-foreground">Gérez vos sessions de cours en direct.</p>
        </div>
        <Button size="lg" className="gap-2">
          <PlusCircle size={18} />
          Planifier un live
        </Button>
      </div>

      {lives.length === 0 ? (
        <div className="text-center py-20 border rounded-xl bg-muted/30">
          <Video className="mx-auto mb-4 text-muted-foreground" size={48} />
          <h2 className="text-xl font-semibold">Aucun live planifié</h2>
          <p className="text-muted-foreground mt-2">Vos sessions en direct apparaîtront ici.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lives.map((live) => (
            <Card key={live.id}>
              <CardHeader>
                <CardTitle className="line-clamp-1">{live.titre}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock size={16} />
                  <span>{live.date}</span>
                </div>
                <Button 
                  className="w-full gap-2" 
                  onClick={() => navigate(`/teacher/lives/${live.id}/room`)}
                >
                  <Play size={16} />
                  Démarrer la session
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}