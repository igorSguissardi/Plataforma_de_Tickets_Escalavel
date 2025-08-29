import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { TicketTypeDTO } from "@/api/events";

interface TicketFormProps {
  onAdd: (ticket: TicketTypeDTO) => void;
}

export function TicketForm({ onAdd }: TicketFormProps) {
  const [sector, setSector] = useState("");
  const [type, setType] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");

  const handleAdd = () => {
    if (!sector || !type || !price || !quantity) return;
    onAdd({
      Sector: sector,
      Type: type,
      Price: parseFloat(price),
      Quantity: parseInt(quantity)
    });
    setSector("");
    setType("");
    setPrice("");
    setQuantity("");
  };

  return (
    <div className="flex gap-3 items-end">
      <div>
        <Label htmlFor="sector">Setor</Label>
        <Input id="sector" value={sector} onChange={e => setSector(e.target.value)} placeholder="A" className="w-20" />
      </div>
      <div>
        <Label htmlFor="type">Tipo</Label>
        <Input id="type" value={type} onChange={e => setType(e.target.value)} placeholder="VIP" className="w-24" />
      </div>
      <div>
        <Label htmlFor="price">Preço</Label>
        <Input id="price" type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="200" className="w-24" />
      </div>
      <div>
        <Label htmlFor="quantity">Qtd</Label>
        <Input id="quantity" type="number" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="100" className="w-20" />
      </div>
      <Button type="button" onClick={handleAdd} className="h-10">Adicionar</Button>
    </div>
  );
}
