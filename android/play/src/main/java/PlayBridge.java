package com.lochesystem.tinyrelics;

import android.app.Activity;
import android.webkit.WebView;
import androidx.webkit.*;
import com.google.android.gms.games.*;
import com.google.android.gms.games.leaderboard.*;
import com.google.android.gms.tasks.Task;
import java.io.*;
import java.util.*;
import org.json.*;

final class PlayBridge {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private final Activity activity;
    private final JSONArray boards;

    static void install(Activity activity, WebView web) {
        if (!"com.lochesystem.tinyrelics".equals(activity.getPackageName())) return;
        try (InputStream in = activity.getAssets().open("boards.json");
             Scanner scanner = new Scanner(in, "UTF-8")) {
            if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return;
            PlayGamesSdk.initialize(activity);
            PlayBridge bridge = new PlayBridge(activity, new JSONArray(scanner.useDelimiter("\\A").next()));
            WebViewCompat.addWebMessageListener(web, "TinyRank", Collections.singleton(ORIGIN),
                (view, message, origin, main, reply) -> {
                    if (!main || !(ORIGIN + "/index.html").equals(view.getUrl())) return;
                    try {
                        String body = message.getData();
                        if (body != null && body.length() <= 2048)
                            bridge.handle(new JSONObject(body), reply);
                    } catch (Exception ignored) { /* Malformed request. */ }
                });
        } catch (Exception ignored) { /* Local records remain available. */ }
    }

    private PlayBridge(Activity activity, JSONArray ids) {
        this.activity = activity;
        boards = ids;
    }

    private static final class Response {
        final JavaScriptReplyProxy reply;
        final int id;
        boolean sent;
        Response(JavaScriptReplyProxy proxy, int seq) { reply = proxy; id = seq; }
        void send(JSONObject value) {
            if (sent) return;
            sent = true;
            try {
                JSONObject out = value == null ? new JSONObject() : value;
                reply.postMessage(out.put("ok", value != null).put("id", id).toString());
            } catch (Exception ignored) { /* WebView closed. */ }
        }
    }

    private void handle(JSONObject req, JavaScriptReplyProxy proxy) throws JSONException {
        Response res = new Response(proxy, req.getInt("id"));
        String op = req.getString("op");
        if (req.getInt("v") != 1 || !Arrays.asList("status","login","load","submit").contains(op)) {
            res.send(null);
            return;
        }
        GamesSignInClient client = PlayGames.getGamesSignInClient(activity);
        ("login".equals(op) ? client.signIn() : client.isAuthenticated()).addOnCompleteListener(auth -> {
            if (!auth.isSuccessful() || !auth.getResult().isAuthenticated()) {
                res.send(null);
                return;
            }
            PlayGames.getPlayersClient(activity).getCurrentPlayer().addOnCompleteListener(result -> {
                try {
                    Player player = result.getResult();
                    String owner = player.getPlayerId();
                    if ("status".equals(op) || "login".equals(op)) {
                        res.send(new JSONObject().put("owner", owner).put("name", player.getDisplayName()));
                        return;
                    }
                    int mode = req.getInt("mode"), target = req.getInt("target");
                    if (!owner.equals(req.getString("owner")) || mode < 0 || mode > 1 || target < -1 || target > 6)
                        throw new IllegalArgumentException();
                    String board = boards.getString(mode * 8 + target + 1);
                    LeaderboardsClient rankings = PlayGames.getLeaderboardsClient(activity);
                    if ("submit".equals(op)) {
                        long ms = req.getLong("ms"), cycles = req.getLong("cycles");
                        int hero = req.getInt("hero");
                        if (hero < 0 || hero > 6 || (target != -1 && target != hero) ||
                            ms <= 0 || ms % 10 != 0 || ms / 300000 != cycles ||
                            ms > req.getLong("survival") || !req.getString("attempt").matches("0[.]9[.]22-([0-9]+-){3}[0-9]+"))
                            throw new IllegalArgumentException();
                        rankings.submitScoreImmediate(board, ms).addOnCompleteListener(t ->
                            res.send(t.isSuccessful() ? new JSONObject() : null));
                    } else {
                        load(rankings, board, owner, req.getInt("period"), req.getBoolean("near"), res);
                    }
                } catch (Exception e) { res.send(null); }
            });
        });
    }

    private static JSONObject row(LeaderboardScore s, String owner) throws JSONException {
        Player player = s.getScoreHolder();
        return new JSONObject().put("rank", s.getRank()).put("ms", s.getRawScore())
            .put("name", s.getScoreHolderDisplayName()).put("self", player != null && owner.equals(player.getPlayerId()));
    }

    private static void load(LeaderboardsClient client, String board, String owner, int period,
                             boolean near, Response res) {
        if (period < 0 || period > 2) throw new IllegalArgumentException();
        int scope = LeaderboardVariant.COLLECTION_PUBLIC;
        Task<AnnotatedData<LeaderboardsClient.LeaderboardScores>> task = near
            ? client.loadPlayerCenteredScores(board, period, scope, 5, false)
            : client.loadTopScores(board, period, scope, 5, false);
        task.addOnCompleteListener(t -> {
            LeaderboardsClient.LeaderboardScores data = null;
            try {
                data = t.getResult().get();
                LeaderboardScoreBuffer scores = data.getScores();
                JSONArray rows = new JSONArray();
                for (int i = 0; i < scores.getCount(); i++) rows.put(row(scores.get(i), owner));
                JSONObject out = new JSONObject().put("rows", rows).put("stale", t.getResult().isStale());
                client.loadCurrentPlayerLeaderboardScore(board, period, scope).addOnCompleteListener(m -> {
                    try {
                        if (m.isSuccessful() && m.getResult().get() != null)
                            out.put("me", row(m.getResult().get(), owner));
                    } catch (Exception ignored) { /* Keep public rows. */ }
                    res.send(out);
                });
            } catch (Exception e) { res.send(null); }
            finally { if (data != null) data.release(); }
        });
    }
}
