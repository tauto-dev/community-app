export interface NamespaceFormData {
  name: string;
  description?: string;
}

export interface NamespaceContextValue {
  namespaces: string[];
  currentNamespace: string | null;
  isLoading: boolean;
}
