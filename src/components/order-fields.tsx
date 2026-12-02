import { TextField } from "@/components/text-field";
import { type OrderFormValues, sanitizePhone } from "@/utils/order-ui";

type Props = {
  values: OrderFormValues;
  errors: Partial<Record<keyof OrderFormValues, string>>;
  onChange: (key: keyof OrderFormValues, value: string) => void;
};

export function OrderFields({ values, errors, onChange }: Props) {
  return (
    <>
      <TextField
        label="Task title"
        value={values.title}
        onChangeText={(t) => onChange("title", t)}
        placeholder="Pay property tax and send receipt"
        maxLength={120}
        error={errors.title}
      />
      <TextField
        label="Details"
        value={values.description}
        onChangeText={(t) => onChange("description", t)}
        placeholder="Where to go, who to meet, documents involved, deadlines"
        maxLength={2000}
        multiline
        error={errors.description}
      />
      <TextField
        label="City in Pakistan"
        value={values.city}
        onChangeText={(t) => onChange("city", t)}
        placeholder="Lahore"
        autoCapitalize="words"
        maxLength={80}
        error={errors.city}
      />
      <TextField
        label="WhatsApp number"
        value={values.contactPhone}
        onChangeText={(t) => onChange("contactPhone", sanitizePhone(t))}
        placeholder="+44 7700 900123"
        keyboardType="phone-pad"
        maxLength={20}
        error={errors.contactPhone}
      />
    </>
  );
}
