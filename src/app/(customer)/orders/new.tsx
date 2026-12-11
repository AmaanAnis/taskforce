import { router } from "expo-router";
import { Button } from "@/components/button";
import { OrderFields } from "@/components/order-fields";
import { Screen } from "@/components/screen";
import { ErrorText, Heading } from "@/components/text";
import { useAction } from "@/hooks/use-action";
import { useApi, withBody } from "@/hooks/use-api";
import { useForm } from "@/hooks/use-form";
import type { OrderFormValues } from "@/utils/order-ui";

const EMPTY: OrderFormValues = {
  title: "",
  description: "",
  city: "",
  contactPhone: "",
};

export default function NewOrder() {
  const api = useApi();
  const form = useForm(EMPTY);

  const submit = useAction(async () => {
    form.begin();
    const result = await api("/api/orders", withBody("POST", form.values));
    if (!result.ok) {
      form.fail(result, "Could not place the order");
      return;
    }
    router.replace("/orders");
  });

  return (
    <Screen>
      <Heading>What needs doing?</Heading>
      <OrderFields
        values={form.values}
        errors={form.errors}
        onChange={form.set}
      />
      {form.formError ? <ErrorText>{form.formError}</ErrorText> : null}
      <Button
        title="Place order"
        loading={submit.pending}
        onPress={submit.run}
      />
    </Screen>
  );
}
