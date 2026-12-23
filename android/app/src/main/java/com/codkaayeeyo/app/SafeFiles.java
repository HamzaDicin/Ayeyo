package com.codkaayeeyo.app;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

/** Files in one private folder. A write finishes completely or leaves the old file exactly as it was. No Android classes, so it can be tested anywhere. */
class SafeFiles {
    static final String UNFINISHED = ".part";
    static class TooLarge extends IOException { TooLarge() { super("File too large"); } }
    private final File root;

    SafeFiles(File root) {
        this.root = root;
        root.mkdirs();
        clearUnfinished(root);
    }
    static boolean isFull(Throwable e) {
        for (; e != null; e = e.getCause()) { String m = String.valueOf(e.getMessage()).toUpperCase(Locale.ROOT); if (m.contains("ENOSPC") || m.contains("NO SPACE") || m.contains("EDQUOT")) return true; }
        return false;
    }
    /** What to tell the parent. With almost no space left, other apps and the database behind the shared sounds fail in their own ways. */
    static String reason(Exception e, long space) { return e instanceof TooLarge ? "long" : isFull(e) || space < 1_000_000 ? "full" : "damaged"; }
    long space() { return root.getUsableSpace(); }
    File file(String path) throws IOException {
        if (!path.matches("[A-Za-z0-9_-]+(\\.[A-Za-z0-9_-]+)*(/[A-Za-z0-9_-]+(\\.[A-Za-z0-9_-]+)*)*")) throw new IOException("Bad path");
        return new File(root, path);
    }
    byte[] read(String path) throws IOException {
        File f = file(path);
        if (!f.isFile()) return null;
        try (InputStream in = new FileInputStream(f)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream((int) f.length()); byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
            return out.toByteArray();
        }
    }
    void write(String path, byte[] data) throws IOException { copy(path, new ByteArrayInputStream(data), Long.MAX_VALUE); }

    synchronized void copy(String path, InputStream in, long max) throws IOException {
        File to = file(path); File part = new File(to.getPath() + UNFINISHED); File dir = to.getParentFile();
        if (dir != null && !dir.isDirectory() && !dir.mkdirs()) throw new IOException("Cannot make a folder", root.getUsableSpace() < 65536 ? new IOException("ENOSPC") : null);
        try {
            try (FileOutputStream out = new FileOutputStream(part)) {
                byte[] b = new byte[16384]; long total = 0;
                for (int n; (n = in.read(b)) > 0; ) { total += n; if (total > max) throw new TooLarge(); out.write(b, 0, n); }
                // Reach the disk before the old file is replaced.
                out.getFD().sync();
            }
            if (!part.renameTo(to)) throw new IOException("Cannot replace the old file");
        } catch (IOException | RuntimeException e) { part.delete(); throw e; }
    }
    synchronized void remove(String path) throws IOException { File f = file(path); if (f.exists() && !f.delete()) throw new IOException("Cannot delete"); }

    List<String> list(String prefix) {
        List<String> out = new ArrayList<>(); walk(root, "", out); out.removeIf((p) -> !p.startsWith(prefix)); Collections.sort(out); return out;
    }
    private static void walk(File dir, String at, List<String> out) {
        File[] all = dir.listFiles(); if (all == null) return;
        for (File f : all) if (f.isDirectory()) walk(f, at + f.getName() + "/", out); else if (!f.getName().endsWith(UNFINISHED)) out.add(at + f.getName());
    }
    private static void clearUnfinished(File dir) {
        File[] all = dir.listFiles(); if (all == null) return;
        for (File f : all) if (f.isDirectory()) clearUnfinished(f); else if (f.getName().endsWith(UNFINISHED)) f.delete();
    }
}
