package com.codkaayeeyo.app;

import static org.junit.Assert.*;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Collections;
import org.junit.Before;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

public class SafeFilesTest {
    @Rule public TemporaryFolder tmp = new TemporaryFolder();
    private SafeFiles files;
    private static byte[] b(String s) { return s.getBytes(StandardCharsets.UTF_8); }
    @Before public void open() throws IOException { files = new SafeFiles(tmp.newFolder("family")); }

    @Test public void readsBackWhatWasWritten() throws IOException {
        files.write("voices/ayeeyo/kaalay.wav", b("one")); files.write("voices/ayeeyo/kaalay.wav", b("two"));
        assertArrayEquals(b("two"), files.read("voices/ayeeyo/kaalay.wav")); assertNull(files.read("voices/ayeeyo/none.wav"));
        assertEquals(Collections.singletonList("voices/ayeeyo/kaalay.wav"), files.list("voices/"));
    }
    /** A phone that fills up, or an app that is closed, halfway through a write. */
    @Test public void keepsTheOldFileWhenAWriteBreaksOff() throws IOException {
        files.write("a.wav", b("old"));
        InputStream breaks = new InputStream() { int n = 0; @Override public int read() throws IOException { if (n++ > 9000) throw new IOException("write failed: ENOSPC (No space left on device)"); return 7; } };
        IOException e = assertThrows(IOException.class, () -> files.copy("a.wav", breaks, 1_000_000));
        assertTrue(SafeFiles.isFull(e)); assertArrayEquals(b("old"), files.read("a.wav")); assertEquals(Collections.singletonList("a.wav"), files.list(""));
    }
    @Test public void ignoresAndClearsUnfinishedFiles() throws IOException {
        File root = tmp.newFolder("again"); SafeFiles f = new SafeFiles(root); f.write("a.wav", b("old"));
        assertTrue(new File(root, "a.wav" + SafeFiles.UNFINISHED).createNewFile());
        SafeFiles next = new SafeFiles(root); assertEquals(Collections.singletonList("a.wav"), next.list("")); assertFalse(new File(root, "a.wav" + SafeFiles.UNFINISHED).exists());
    }
    @Test public void refusesTooLargeFiles() {
        assertThrows(SafeFiles.TooLarge.class, () -> files.copy("a", new ByteArrayInputStream(new byte[5000]), 4999));
        assertEquals(Collections.emptyList(), files.list(""));
    }
    @Test public void neverLeavesItsOwnFolder() {
        for (String bad : Arrays.asList("../x", "a/../../x", "/etc/passwd", "", "a//b", "a\\b", "voices/../save.json")) assertThrows(bad, IOException.class, () -> files.write(bad, b("x")));
    }
    /** On a full phone the app that shares the note can break too, with an error that says nothing about space. */
    @Test public void namesTheRealReason() {
        IOException odd = new IOException("disk I/O error (code 4874)");
        assertEquals("full", SafeFiles.reason(odd, 16384)); assertEquals("damaged", SafeFiles.reason(odd, 500_000_000L));
        assertEquals("full", SafeFiles.reason(new IOException("ENOSPC"), 500_000_000L)); assertEquals("long", SafeFiles.reason(new SafeFiles.TooLarge(), 0));
    }
    @Test public void removes() throws IOException { files.write("a", b("x")); files.remove("a"); files.remove("a"); assertNull(files.read("a")); }
}
