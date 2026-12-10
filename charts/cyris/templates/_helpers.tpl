{{/*
Labels communs Cyris
*/}}
{{- define "cyris.labels" -}}
app.kubernetes.io/part-of: cyris
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end -}}

{{- define "cyris.namespace" -}}
{{- .Values.namespace | default "cyris" -}}
{{- end -}}

{{- define "cyris.frontend.selectorLabels" -}}
app: cyris-frontend
{{- end -}}

{{- define "cyris.backend.selectorLabels" -}}
app: cyris-backend
{{- end -}}
