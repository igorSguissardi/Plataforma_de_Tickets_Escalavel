import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createEvent, type EventCreationDTO, type TicketTypeDTO } from "@/api/events";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import axios from "axios";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TicketForm } from "./TicketForm";

const GENRE_OPTIONS = [
  "Cinema","Música","Teatro","Artes Visuais","Literatura","Tecnologia","Educação","Esportes","Gastronomia","Negócios","Saúde","Bem-estar"
];

export function EventForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tickets, setTickets] = useState<TicketTypeDTO[]>([]);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors }, setValue, reset, watch } = useForm<EventCreationDTO>({
    defaultValues: {
      Name: '',Description: '',Event_Date: '',Image_URL: '',Genre: '',
      Location: { Name: '', Address_street: '', Address_city: '', Address_state: '', Address_zipcode: '', Phone: '' },
      Organizer: { Name: '', Contact_Email: '', Contact_Phone: '' },
      Tickets: []
    }
  });

  const mutation = useMutation({
    mutationFn: createEvent,
    onMutate: () => setIsSubmitting(true),
    onSuccess: (data) => {
      if (data && data.Id) {
        toast.success("Evento criado com sucesso!", { description: "Seu evento foi criado e está pronto." });
        queryClient.invalidateQueries({ queryKey: ['events'] });
        reset();
        navigate("/");
      } else {
        toast.error("Erro ao criar evento.", { description: "O backend não retornou o evento criado. Verifique os dados ou tente novamente." });
      }
    },
    onError: (error: unknown) => {
      let description = "Tente novamente mais tarde.";
      if (axios.isAxiosError(error)) {
        const data: any = error.response?.data;
        if (data?.errors && Array.isArray(data.errors)) description = data.errors.join(" | ");
        else if (data?.error) description = data.error;
        else if (typeof data === 'string') description = data;
      }
      console.error("Erro ao criar evento:", error);
      toast.error("Erro ao criar evento.", { description });
    },
    onSettled: () => setIsSubmitting(false)
  });

  const onSubmit = (data: EventCreationDTO) => {
    const formattedData = { ...data, Event_Date: new Date(data.Event_Date).toISOString() };
    console.log('Payload enviado para criação de evento:', formattedData);
    if (process.env.NODE_ENV === 'development' && !import.meta.env.VITE_API_READY) {
      setTimeout(() => { toast.success("Evento criado (simulação)"); reset(); navigate("/"); }, 800); return; }
    mutation.mutate(formattedData);
  };

  // Adiciona ticket ao array
  const addTicket = (ticket: TicketTypeDTO) => {
    setTickets(prev => [...prev, ticket]);
    setValue('Tickets', [...tickets, ticket], { shouldValidate: true });
  };

  // Remove ticket
  const removeTicket = (index: number) => {
    const newTickets = tickets.filter((_, i) => i !== index);
    setTickets(newTickets);
    setValue('Tickets', newTickets, { shouldValidate: true });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Seção: Info principal */}
      <Card className="bg-card border-border">
        <CardHeader className="p-5 sm:p-6 border-b border-border/50">
          <CardTitle className="text-lg sm:text-xl">Informações do Evento</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Detalhes principais do seu evento</CardDescription>
        </CardHeader>
        <CardContent className="p-5 sm:p-6 space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Evento*</Label>
              <Input id="name" placeholder="Ex: Festival Independente" {...register("Name", { required: "Nome é obrigatório" })} className={errors.Name ? "border-destructive" : ""} />
              {errors.Name && <p className="text-xs text-destructive">{errors.Name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="genre">Categoria*</Label>
              <Select onValueChange={(v) => setValue("Genre", v, { shouldValidate: true })} defaultValue="">
                <SelectTrigger id="genre" className="h-10"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>{GENRE_OPTIONS.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
              </Select>
              {/* Campo oculto para registro da validação */}
              <input type="hidden" {...register("Genre", { required: "Categoria é obrigatória" })} />
              {errors.Genre && <p className="text-xs text-destructive">{errors.Genre.message}</p>}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descrição*</Label>
            <Textarea id="description" rows={4} placeholder="Detalhes, atrações, público alvo..." {...register("Description", { required: "Descrição é obrigatória" })} className={errors.Description ? "border-destructive" : ""} />
            {errors.Description && <p className="text-xs text-destructive">{errors.Description.message}</p>}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="date">Data e Hora*</Label>
              <Input id="date" type="datetime-local" {...register("Event_Date", { required: "Data e hora são obrigatórias" })} className={errors.Event_Date ? "border-destructive" : ""} />
              {errors.Event_Date && <p className="text-xs text-destructive">{errors.Event_Date.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="image">URL da Imagem*</Label>
              <Input id="image" placeholder="https://...jpg" {...register("Image_URL", { required: "URL da imagem é obrigatória" })} className={errors.Image_URL ? "border-destructive" : ""} />
              {errors.Image_URL && <p className="text-xs text-destructive">{errors.Image_URL.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seção: Local */}
      <Card className="bg-card border-border">
        <CardHeader className="p-5 sm:p-6 border-b border-border/50">
          <CardTitle className="text-lg sm:text-xl">Local do Evento</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Onde acontecerá</CardDescription>
        </CardHeader>
        <CardContent className="p-5 sm:p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="location-name">Nome do Local*</Label>
            <Input id="location-name" placeholder="Centro Cultural" {...register("Location.Name", { required: "Nome do local é obrigatório" })} className={errors.Location?.Name ? "border-destructive" : ""} />
            {errors.Location?.Name && <p className="text-xs text-destructive">{errors.Location.Name.message}</p>}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="address-street">Endereço*</Label>
              <Input id="address-street" placeholder="Rua, número" {...register("Location.Address_street", { required: "Endereço é obrigatório" })} className={errors.Location?.Address_street ? "border-destructive" : ""} />
              {errors.Location?.Address_street && <p className="text-xs text-destructive">{errors.Location.Address_street.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="address-city">Cidade*</Label>
              <Input id="address-city" placeholder="São Paulo" {...register("Location.Address_city", { required: "Cidade é obrigatória" })} className={errors.Location?.Address_city ? "border-destructive" : ""} />
              {errors.Location?.Address_city && <p className="text-xs text-destructive">{errors.Location.Address_city.message}</p>}
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="address-state">Estado*</Label>
              <Input id="address-state" maxLength={2} placeholder="SP" {...register("Location.Address_state", { required: "Estado é obrigatório", maxLength: 2 })} className={errors.Location?.Address_state ? "border-destructive" : ""} />
              {errors.Location?.Address_state && <p className="text-xs text-destructive">{errors.Location.Address_state.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="address-zipcode">CEP*</Label>
              <Input id="address-zipcode" placeholder="00000-000" {...register("Location.Address_zipcode", { required: "CEP é obrigatório" })} className={errors.Location?.Address_zipcode ? "border-destructive" : ""} />
              {errors.Location?.Address_zipcode && <p className="text-xs text-destructive">{errors.Location.Address_zipcode.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="location-phone">Telefone</Label>
              <Input id="location-phone" placeholder="(00) 00000-0000" {...register("Location.Phone")} />
              {errors.Location?.Phone && <p className="text-xs text-destructive">{errors.Location.Phone.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seção: Organizador */}
      <Card className="bg-card border-border">
        <CardHeader className="p-5 sm:p-6 border-b border-border/50">
          <CardTitle className="text-lg sm:text-xl">Organizador</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Contato responsável</CardDescription>
        </CardHeader>
        <CardContent className="p-5 sm:p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="organizer-name">Nome*</Label>
            <Input id="organizer-name" placeholder="Pessoa ou organização" {...register("Organizer.Name", { required: "Nome do organizador é obrigatório" })} className={errors.Organizer?.Name ? "border-destructive" : ""} />
            {errors.Organizer?.Name && <p className="text-xs text-destructive">{errors.Organizer.Name.message}</p>}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="organizer-email">Email*</Label>
              <Input id="organizer-email" type="email" placeholder="contato@exemplo.com" {...register("Organizer.Contact_Email", { required: "Email é obrigatório" })} className={errors.Organizer?.Contact_Email ? "border-destructive" : ""} />
              {errors.Organizer?.Contact_Email && <p className="text-xs text-destructive">{errors.Organizer.Contact_Email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="organizer-phone">Telefone*</Label>
              <Input id="organizer-phone" placeholder="(00) 00000-0000" {...register("Organizer.Contact_Phone", { required: "Telefone é obrigatório" })} className={errors.Organizer?.Contact_Phone ? "border-destructive" : ""} />
              {errors.Organizer?.Contact_Phone && <p className="text-xs text-destructive">{errors.Organizer.Contact_Phone.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seção: Tipos de Ingresso */}
      <Card className="bg-card border-border">
        <CardHeader className="p-5 sm:p-6 border-b border-border/50">
          <CardTitle className="text-lg sm:text-xl">Tipos de Ingresso</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Adicione os tipos de ingresso do evento</CardDescription>
        </CardHeader>
        <CardContent className="p-5 sm:p-6 space-y-6">
          <TicketForm onAdd={addTicket} />
          <div className="space-y-2">
            {tickets.length === 0 && <p className="text-muted-foreground text-sm">Nenhum ingresso adicionado.</p>}
            {tickets.map((ticket, idx) => (
              <div key={idx} className="flex gap-4 items-center border rounded p-2">
                <div className="flex-1 text-sm">
                  <span className="font-medium">Setor:</span> {ticket.Sector} | <span className="font-medium">Tipo:</span> {ticket.Type} | <span className="font-medium">Preço:</span> R$ {ticket.Price} | <span className="font-medium">Qtd:</span> {ticket.Quantity}
                </div>
                <Button type="button" variant="destructive" size="sm" onClick={() => removeTicket(idx)}>Remover</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <CardFooter className="flex flex-col sm:flex-row justify-end gap-3 p-5 sm:p-6">
        <Button type="button" variant="outline" onClick={() => reset()} disabled={isSubmitting} className="w-full sm:w-auto">Cancelar</Button>
        <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
          <Sparkles className="h-4 w-4" />
          {isSubmitting ? "Criando..." : "Criar Evento"}
        </Button>
      </CardFooter>
    </form>
  );
}
