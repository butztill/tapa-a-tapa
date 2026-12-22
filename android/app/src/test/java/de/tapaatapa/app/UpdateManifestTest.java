package de.tapaatapa.app;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertThrows;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.util.Arrays;
import org.junit.BeforeClass;
import org.junit.Test;

/** Update-Liste mit einem Wegwerfschlüssel unterschrieben, im selben Format wie scripts/SignUpdate.java */
public class UpdateManifestTest {

    private static final String APP = "de.tapaatapa.app";
    private static final byte[] APK = "Test TapaATapa-1.99.apk".getBytes(StandardCharsets.UTF_8);
    private static PublicKey key;
    private static String signed;

    @BeforeClass
    public static void sign() throws Exception {
        KeyPair pair = KeyPairGenerator.getInstance("RSA").generateKeyPair();
        key = pair.getPublic();
        String payload = String.format(
            "{\"app\":\"%s\",\"version\":\"1.99\",\"build\":99,\"files\":{\"android\":{\"file\":\"TapaATapa-1.99.apk\",\"size\":%d,\"sha256\":\"%s\"}}}",
            APP, APK.length, hex(MessageDigest.getInstance("SHA-256").digest(APK)));
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initSign(pair.getPrivate());
        s.update(payload.getBytes(StandardCharsets.UTF_8));
        signed = "{\"payload\":\"" + payload.replace("\"", "\\\"") + "\",\"sig\":\"" + hex(s.sign()) + "\"}";
    }

    private static String hex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    private static void assertRejected(String raw, PublicKey k, String app) {
        assertThrows(UpdateManifest.UpdateException.class, () -> UpdateManifest.parse(raw, k, app));
    }

    @Test
    public void echteSignaturGilt() throws Exception {
        UpdateManifest m = UpdateManifest.parse(signed, key, APP);
        assertEquals(99, m.build);
        assertEquals("1.99", m.version);
        assertEquals("TapaATapa-1.99.apk", m.file);
    }

    @Test
    public void veraenderteListeFaelltDurch() throws Exception {
        assertRejected(signed.replace("1.99", "1.98"), key, APP);
        assertRejected(signed, KeyPairGenerator.getInstance("RSA").generateKeyPair().getPublic(), APP);
        assertRejected(signed, key, "de.hanziweg.app");
        assertRejected("{}", key, APP);
        assertRejected("kein JSON", key, APP);
    }

    @Test
    public void pruefsumme() throws Exception {
        UpdateManifest m = UpdateManifest.parse(signed, key, APP);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        m.copyChecked(new ByteArrayInputStream(APK), out, null);
        assertArrayEquals(APK, out.toByteArray());
        for (byte[] wrong : new byte[][] { "Test TapaATapa-1.98.apk".getBytes(), Arrays.copyOf(APK, 10), Arrays.copyOf(APK, 40), {} }) {
            assertThrows(UpdateManifest.UpdateException.class, () -> m.copyChecked(new ByteArrayInputStream(wrong), null, null));
        }
    }
}
