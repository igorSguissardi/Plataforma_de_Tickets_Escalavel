import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { createEvent, type EventCreationDTO } from "@/api/events";
// import { format } from "date-fns";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const GENRE_OPTIONS = [
  "Cinema",
  "Música",
  "Teatro",
  "Artes Visuais",
  "Literatura",
  "Tecnologia",
  "Educação",
  "Esportes",
  "Gastronomia",
  "Negócios",
  "Saúde",
  "Bem-estar"
];

export function EventForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm<EventCreationDTO>({
    defaultValues: {
      Name: '',
      Description: '',
      Event_Date: '',
      Image_URL: '',
      Genre: '',
      Location: {
        Name: '',
        Address_street: '',
        Address_city: '',
        Address_state: '',
        Address_zipcode: '',
        Phone: ''
      },
      Organizer: {
        Name: '',
        Contact_Email: '',
        Contact_Phone: ''
      }
    }
  });
  
  const mutation = useMutation({
    mutationFn: createEvent,
    onMutate: () => {
      setIsSubmitting(true);
    },
    onSuccess: () => {
      toast.success("Evento criado com sucesso!", {
        description: "Seu evento foi criado e está pronto para vender ingressos.",
        action: {
          label: "Ver Eventos",
          onClick: () => navigate("/"),
        },
      });
      reset();
      navigate("/");
    },
    onError: (error) => {
      console.error("Erro ao criar evento:", error);
      toast.error("Erro ao criar evento. Por favor, tente novamente.", {
        description: "Ocorreu um erro ao processar sua solicitação. Tente novamente mais tarde.",
      });
    },
    onSettled: () => {
      setIsSubmitting(false);
    }
  });

  const onSubmit = (data: EventCreationDTO) => {
    // Formatar a data para o formato ISO esperado pela API
    const formattedData = {
      ...data,
      Event_Date: new Date(data.Event_Date).toISOString()
    };
    
    // Se estivermos em modo de desenvolvimento e a API não estiver pronta,
    // simulamos o sucesso da criação do evento
    if (process.env.NODE_ENV === 'development' && !import.meta.env.VITE_API_READY) {
      console.log('API ainda não está pronta. Simulando sucesso:', formattedData);
      setTimeout(() => {
        toast.success("Evento criado com sucesso! (Modo de simulação)", {
          description: "API ainda não está pronta. Este é apenas um teste.",
        });
        reset();
        navigate("/");
      }, 1000);
      return;
    }
    
    mutation.mutate(formattedData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <Card className="bg-card border-border shadow-md">
        <CardHeader className="bg-gradient-luma-primary text-primary-foreground p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Informações do Evento</CardTitle>
          <CardDescription className="text-primary-foreground/90 text-xs sm:text-sm">
            Preencha os detalhes principais do seu evento
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 sm:pt-6 px-4 sm:px-6 space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="name" className="text-sm">Nome do Evento*</Label>
              <Input
                id="name"
                placeholder="Ex: Festival de Cinema Independente"
                {...register("Name", { required: "Nome é obrigatório" })}
                className={errors.Name ? "border-destructive text-sm" : "text-sm"}
              />
              {errors.Name && (
                <p className="text-xs sm:text-sm text-destructive">{errors.Name.message}</p>
              )}
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="genre" className="text-sm">Categoria*</Label>
              <Select
                onValueChange={(value) => setValue("Genre", value)}
                defaultValue=""
              >
                <SelectTrigger id="genre" className="text-sm h-9 sm:h-10">
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {GENRE_OPTIONS.map((genre) => (
                    <SelectItem key={genre} value={genre} className="text-sm">
                      {genre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.Genre && (
                <p className="text-xs sm:text-sm text-destructive">{errors.Genre.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            <Label htmlFor="description" className="text-sm">Descrição*</Label>
            <Textarea
              id="description"
              placeholder="Descreva detalhes importantes sobre o evento..."
              rows={3}
              {...register("Description", { required: "Descrição é obrigatória" })}
              className={errors.Description ? "border-destructive text-sm" : "text-sm"}
            />
            {errors.Description && (
              <p className="text-xs sm:text-sm text-destructive">{errors.Description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="date" className="text-sm">Data e Hora*</Label>
              <Input
                id="date"
                type="datetime-local"
                {...register("Event_Date", { required: "Data e hora são obrigatórias" })}
                className={errors.Event_Date ? "border-destructive text-sm h-9 sm:h-10" : "text-sm h-9 sm:h-10"}
              />
              {errors.Event_Date && (
                <p className="text-xs sm:text-sm text-destructive">{errors.Event_Date.message}</p>
              )}
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="image" className="text-sm">URL da Imagem</Label>
              <Input
                id="image"
                placeholder="https://exemplo.com/imagem.jpg"
                {...register("Image_URL")}
                className="text-sm h-9 sm:h-10"
              />
              {errors.Image_URL && (
                <p className="text-xs sm:text-sm text-destructive">{errors.Image_URL.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border shadow-md">
        <CardHeader className="border-b border-border/30 p-4 sm:p-6">
          <CardTitle className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent text-lg sm:text-xl">Local do Evento</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Informe onde o evento será realizado
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 sm:pt-6 px-4 sm:px-6 space-y-4 sm:space-y-6">
          <div className="space-y-2">
            <Label htmlFor="location-name">Nome do Local*</Label>
            <Input
              id="location-name"
              placeholder="Ex: Centro Cultural Nova Era"
              {...register("Location.Name", { required: "Nome do local é obrigatório" })}
              className={errors.Location?.Name ? "border-destructive" : ""}
            />
            {errors.Location?.Name && (
              <p className="text-sm text-destructive">{errors.Location.Name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="address-street">Endereço*</Label>
              <Input
                id="address-street"
                placeholder="Rua, número"
                {...register("Location.Address_street", { required: "Endereço é obrigatório" })}
                className={errors.Location?.Address_street ? "border-destructive" : ""}
              />
              {errors.Location?.Address_street && (
                <p className="text-sm text-destructive">{errors.Location.Address_street.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address-city">Cidade*</Label>
              <Input
                id="address-city"
                placeholder="Ex: São Paulo"
                {...register("Location.Address_city", { required: "Cidade é obrigatória" })}
                className={errors.Location?.Address_city ? "border-destructive" : ""}
              />
              {errors.Location?.Address_city && (
                <p className="text-sm text-destructive">{errors.Location.Address_city.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="address-state">Estado*</Label>
              <Input
                id="address-state"
                placeholder="Ex: SP"
                maxLength={2}
                {...register("Location.Address_state", { required: "Estado é obrigatório", maxLength: 2 })}
                className={errors.Location?.Address_state ? "border-destructive" : ""}
              />
              {errors.Location?.Address_state && (
                <p className="text-sm text-destructive">{errors.Location.Address_state.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address-zipcode">CEP*</Label>
              <Input
                id="address-zipcode"
                placeholder="00000-000"
                {...register("Location.Address_zipcode", { required: "CEP é obrigatório" })}
                className={errors.Location?.Address_zipcode ? "border-destructive" : ""}
              />
              {errors.Location?.Address_zipcode && (
                <p className="text-sm text-destructive">{errors.Location.Address_zipcode.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="location-phone">Telefone do Local</Label>
              <Input
                id="location-phone"
                placeholder="(00) 00000-0000"
                {...register("Location.Phone")}
                className={errors.Location?.Phone ? "border-destructive" : ""}
              />
              {errors.Location?.Phone && (
                <p className="text-sm text-destructive">{errors.Location.Phone.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border shadow-md">
        <CardHeader className="border-b border-border/30 p-4 sm:p-6">
          <CardTitle className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent text-lg sm:text-xl">Organizador</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Informações de contato do responsável pelo evento
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 sm:pt-6 px-4 sm:px-6 space-y-4 sm:space-y-6">
          <div className="space-y-2">
            <Label htmlFor="organizer-name">Nome do Organizador*</Label>
            <Input
              id="organizer-name"
              placeholder="Nome da pessoa ou organização"
              {...register("Organizer.Name", { required: "Nome do organizador é obrigatório" })}
              className={errors.Organizer?.Name ? "border-destructive" : ""}
            />
            {errors.Organizer?.Name && (
              <p className="text-sm text-destructive">{errors.Organizer.Name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="organizer-email">Email de Contato*</Label>
              <Input
                id="organizer-email"
                type="email"
                placeholder="contato@exemplo.com"
                {...register("Organizer.Contact_Email", { required: "Email é obrigatório" })}
                className={errors.Organizer?.Contact_Email ? "border-destructive" : ""}
              />
              {errors.Organizer?.Contact_Email && (
                <p className="text-sm text-destructive">{errors.Organizer.Contact_Email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="organizer-phone">Telefone de Contato*</Label>
              <Input
                id="organizer-phone"
                placeholder="(00) 00000-0000"
                {...register("Organizer.Contact_Phone", { required: "Telefone é obrigatório" })}
                className={errors.Organizer?.Contact_Phone ? "border-destructive" : ""}
              />
              {errors.Organizer?.Contact_Phone && (
                <p className="text-sm text-destructive">{errors.Organizer.Contact_Phone.message}</p>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-between gap-3 p-4 sm:p-6">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => reset()} 
            disabled={isSubmitting}
            className="w-full sm:w-auto text-sm h-9 sm:h-10"
          >
            Cancelar
          </Button>
          <Button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full sm:w-auto bg-gradient-luma-primary hover:opacity-90 text-primary-foreground flex items-center justify-center gap-2 px-4 sm:px-6 h-9 sm:h-10 text-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isSubmitting ? "Criando evento..." : "Criar Evento"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
