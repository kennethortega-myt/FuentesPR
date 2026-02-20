package pe.gob.onpe.consultaopbackend.utils;

import io.jsonwebtoken.Claims;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;

import org.apache.commons.lang3.exception.ExceptionUtils;
import org.springframework.stereotype.Service;

import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

@Service
@RequiredArgsConstructor(access = AccessLevel.PRIVATE)
public class Funciones {

    // private final CypherProperties cypherProperties;

    private static final int LONGITUDIV = 12;
    private static final int LONGITUDTAG = 128;

    public static Map<String, Object> getMapFromIoJsonwebtokenClaims(Claims claims) {
        return new HashMap<>(claims);
    }

    // public String descifrarDNI(String encryptedDni) {
    //     try {
    //         // 1. Obtener la clave de cifrado (Secret Key).
    //         byte[] keyBytes = cipherProperties.cipherKey().getBytes();
    //         SecretKeySpec secretKey = new SecretKeySpec(keyBytes, "AES");
            
    //         // 2. Decodificar el String de entrada (Base64) en bytes.
    //         byte[] ivAndEncrypted = Base64.getDecoder().decode(encryptedDni);

    //         // 3. Separar el IV (Initialization Vector) del texto cifrado.
    //         // Se asume que el IV (vector de inicialización) está al inicio y tiene una longitud fija (LONGITUDIV).
    //         byte[] iv = new byte[LONGITUDIV];
    //         byte[] encryptedBytes = new byte[ivAndEncrypted.length - iv.length];
            
    //         // Copiar el IV.
    //         System.arraycopy(ivAndEncrypted, 0, iv, 0, iv.length);
            
    //         // Copiar el texto cifrado.
    //         System.arraycopy(ivAndEncrypted, iv.length, encryptedBytes, 0, encryptedBytes.length);

    //         // 4. Inicializar el Cipher para descifrado.
    //         Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            
    //         // GCMParameterSpec necesita la longitud del tag (LONGITUDTAG) y el IV.
    //         GCMParameterSpec spec = new GCMParameterSpec(LONGITUDTAG, iv);
            
    //         cipher.init(Cipher.DECRYPT_MODE, secretKey, spec);

    //         // 5. Descifrar los bytes.
    //         byte[] decryptedBytes = cipher.doFinal(encryptedBytes);
            
    //         // 6. Convertir los bytes descifrados a String y retornar.
    //         return new String(decryptedBytes);
        
    //     } catch (Exception e) {
    //         // Manejo de errores (claves incorrectas, formato inválido, etc.)
    //         // Log.error(ExceptionUtils.getStackTrace(e));
    //         return null;
    //     }
    // }
}
