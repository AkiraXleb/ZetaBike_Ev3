package cl.zetabikes.backend.util;

import java.util.regex.Pattern;

// Validación del RUT chileno con módulo 11 (el mismo algoritmo de la Evaluación 1)
public final class ValidadorRut {

    private static final Pattern FORMATO = Pattern.compile("^[0-9]{7,8}-[0-9kK]$");

    private ValidadorRut() {
    }

    // Calcula el dígito verificador: multiplica cada dígito por 2,3,4,5,6,7 desde la derecha
    public static String calcularDv(String cuerpo) {
        int suma = 0;
        int multiplicador = 2;
        for (int i = cuerpo.length() - 1; i >= 0; i--) {
            suma += Character.getNumericValue(cuerpo.charAt(i)) * multiplicador;
            multiplicador = multiplicador < 7 ? multiplicador + 1 : 2;
        }
        int dv = 11 - (suma % 11);
        if (dv == 11) {
            return "0";
        }
        if (dv == 10) {
            return "k";
        }
        return String.valueOf(dv);
    }

    // Revisa el formato 12345678-5 y que el dígito verificador sea correcto
    public static boolean esValido(String run) {
        if (run == null) {
            return false;
        }
        String limpio = run.replace(".", "").replace(" ", "");
        if (!FORMATO.matcher(limpio).matches()) {
            return false;
        }
        String[] partes = limpio.split("-");
        return calcularDv(partes[0]).equalsIgnoreCase(partes[1]);
    }

    // Deja el RUT sin puntos y con k minúscula
    public static String normalizar(String run) {
        return run.replace(".", "").replace(" ", "").toLowerCase();
    }
}
