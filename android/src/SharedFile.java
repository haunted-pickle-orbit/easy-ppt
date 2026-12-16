package io.github.haunted_pickle_orbit.haodu;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

// A private read-only provider for one system-granted file URI per share.
public final class SharedFile extends ContentProvider {
    static File folder(Context context) { return new File(context.getCacheDir(), "outgoing"); }

    static String mime(String name) {
        String lower = name.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".pptx")) return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
        if (lower.endsWith(".haodu")) return "application/vnd.haodu.project";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".pdf")) return "application/pdf";
        return null;
    }

    static void prune(Context context) {
        File[] dirs = folder(context).listFiles();
        if (dirs == null) return;
        long cutoff = System.currentTimeMillis() - 24 * 60 * 60 * 1000L;
        for (File dir : dirs) {
            if (!dir.getName().matches("[a-f0-9-]{36}") || dir.lastModified() >= cutoff) continue;
            File[] old = dir.listFiles();
            if (old != null) for (File item : old) item.delete();
            dir.delete();
        }
    }

    private File resolve(Uri uri) {
        List<String> path = uri.getPathSegments();
        if (path.size() != 2 || !path.get(0).matches("[a-f0-9-]{36}")) return null;
        String name = path.get(1);
        if (!name.equals(new File(name).getName()) || mime(name) == null) return null;
        File file = new File(new File(folder(getContext()), path.get(0)), name);
        return file.isFile() ? file : null;
    }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri uri) {
        File f = resolve(uri);
        return f == null ? null : mime(f.getName());
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File f = resolve(uri);
        if (!"r".equals(mode) || f == null) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public Cursor query(Uri uri, String[] columns, String where, String[] args, String sort) {
        File f = resolve(uri);
        if (f == null) return null;
        if (columns == null) columns = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        List<String> fields = new ArrayList<>();
        List<Object> values = new ArrayList<>();
        for (String column : columns) {
            if (OpenableColumns.DISPLAY_NAME.equals(column)) values.add(f.getName());
            else if (OpenableColumns.SIZE.equals(column)) values.add(f.length());
            else if ("mime_type".equals(column)) values.add(mime(f.getName()));
            else continue;
            fields.add(column);
        }
        MatrixCursor cursor = new MatrixCursor(fields.toArray(new String[0]), 1);
        cursor.addRow(values);
        return cursor;
    }

    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String where, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String where, String[] args) { throw new UnsupportedOperationException(); }
}
