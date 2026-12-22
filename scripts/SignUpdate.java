import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.*;
import java.util.*;

/**
 * Erzeugt die unterschriebene Update-Liste (update.json) für ein Release:
 *
 *   java scripts/SignUpdate.java <Build-Nummer> <Ordner mit der APK> <Ziel update.json>
 *
 * Unterschrieben wird mit dem Signierschlüssel der App, aus denselben Umgebungsvariablen wie beim APK-Bau
 * (ANDROID_KEYSTORE_PATH, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD).
 * Die installierte App prüft die Liste gegen das Zertifikat, mit dem sie selbst signiert ist.
 */
public class SignUpdate {
    /** Dateiname im Release → Paketart in update.json (%s = Build-Nummer) */
    private static final String[][] FILES = {{"android", "TapaATapa-1.%s.apk"}};

    public static void main(String[] a) throws Exception {
        int build = Integer.parseInt(a[0]);
        Path dir = Paths.get(a[1]);

        StringBuilder files = new StringBuilder();
        for (String[] f : FILES) {
            Path p = dir.resolve(String.format(f[1], build));
            if (!Files.isRegularFile(p)) throw new IllegalStateException("Datei fehlt im Release: " + p);
            if (files.length() > 0) files.append(',');
            files.append(String.format("\"%s\":{\"file\":\"%s\",\"size\":%d,\"sha256\":\"%s\"}", f[0], p.getFileName(), Files.size(p), sha256(p)));
        }
        String payload = String.format("{\"app\":\"%s\",\"version\":\"1.%d\",\"build\":%d,\"files\":{%s}}", "de.tapaatapa.app", build, build, files);

        String storePw = System.getenv("ANDROID_KEYSTORE_PASSWORD");
        String keyPw = env("ANDROID_KEY_PASSWORD", storePw);
        String alias = env("ANDROID_KEY_ALIAS", "tapaatapa");
        KeyStore ks = KeyStore.getInstance(new File(System.getenv("ANDROID_KEYSTORE_PATH")), storePw.toCharArray());
        PrivateKey key = (PrivateKey) ks.getKey(alias, keyPw.toCharArray());
        if (key == null) throw new IllegalStateException("Schlüssel nicht im Keystore: " + alias);

        byte[] bytes = payload.getBytes(StandardCharsets.UTF_8);
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initSign(key);
        s.update(bytes);
        String sig = HexFormat.of().formatHex(s.sign());
        Files.writeString(Paths.get(a[2]), "{\"payload\":\"" + payload.replace("\"", "\\\"") + "\",\"sig\":\"" + sig + "\"}\n");
        System.out.println(payload);
    }

    private static String env(String name, String fallback) {
        String v = System.getenv(name);
        return v == null || v.isEmpty() ? fallback : v;
    }

    private static String sha256(Path p) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (InputStream in = Files.newInputStream(p)) {
            byte[] buf = new byte[1 << 17];
            for (int n; (n = in.read(buf)) > 0; ) md.update(buf, 0, n);
        }
        return HexFormat.of().formatHex(md.digest());
    }
}
