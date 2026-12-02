import { ActivityIndicator } from "react-native";
import { ErrorText } from "@/components/text";
import { colors } from "@/utils/theme";

export function LoadState({
  data,
  error,
}: {
  data: unknown;
  error: string | null;
}) {
  return (
    <>
      {!data && !error ? <ActivityIndicator color={colors.green} /> : null}
      {error ? <ErrorText>{error}</ErrorText> : null}
    </>
  );
}
