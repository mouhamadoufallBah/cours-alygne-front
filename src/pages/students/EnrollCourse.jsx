import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import api from "@/services/api";
import Navbar from "../../components/layouts/Navbar";
import { Button } from "../../components/ui/button";
import { useCourse } from "@/hooks/useCourse";
import { useAuth } from "@/contexts/AuthContext";

export default function EnrollCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { course } = useCourse(id);
  const [loading, setLoading] = useState(false);

  const handleEnroll = async () => {
    setLoading(true);
    try {
      await api.post(`/courses/${id}/enroll`);
      navigate(`/courses/${id}`, { replace: true });
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar isAuthenticated={isAuthenticated} />
      
      <div className="max-w-md mx-auto mt-20 p-6 border rounded-xl text-center space-y-6">
        <h1 className="text-2xl font-bold">S'inscrire au cours</h1>
        <p className="text-muted-foreground">
          Vous êtes sur le point de rejoindre : <br />
          <strong className="text-foreground">{course?.titre}</strong>
        </p>

        <Button 
          className="w-full" 
          size="lg" 
          onClick={handleEnroll}
          disabled={loading}
        >
          {loading ? "Inscription..." : "Confirmer l'inscription"}
        </Button>
        
        <Button 
          variant="ghost" 
          className="w-full" 
          onClick={() => navigate(-1)}
        >
          Annuler
        </Button>
      </div>
    </div>
  );
}