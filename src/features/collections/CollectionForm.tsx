
import { useState } from "react";
import type { FormEvent } from "react";

interface CollectionFormProps {
  onSubmit: (name: string) => boolean;
  initialName?: string;
  onNameChange?: () => void;
}

function CollectionForm({
  onSubmit,
  initialName = "",
  onNameChange,
}: CollectionFormProps) {
  const [name, setName] = useState(initialName);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (trimmedName.length === 0) {
      return;
    }

    const isSuccessful = onSubmit(trimmedName);

    if (isSuccessful) {
      setName("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="collection-form">
      <input
        type="text"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          onNameChange?.();
        }}
        placeholder="نام مجموعه"
      />

      <button type="submit">ثبت مجموعه</button>
    </form>
  );
}

export default CollectionForm;
