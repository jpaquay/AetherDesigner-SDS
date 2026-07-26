import 'dart:convert';
import 'dart:html' as html;
import 'dart:async';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

void main() {
  runApp(const A2UIApp());
}

class A2UIApp extends StatefulWidget {
  const A2UIApp({super.key});

  @override
  State<A2UIApp> createState() => _A2UIAppState();
}

class _A2UIAppState extends State<A2UIApp> {
  String _currentTheme = 'classic';
  bool _isEmbedMode = false;

  @override
  void initState() {
    super.initState();
    final String? themeParam = Uri.base.queryParameters['theme'];
    if (themeParam != null && themeParam.isNotEmpty) {
      _currentTheme = themeParam;
    }

    final String? embedParam = Uri.base.queryParameters['embed'];
    if (embedParam == 'true' || embedParam == '1') {
      _isEmbedMode = true;
    }
  }

  void _switchTheme(String newTheme) {
    setState(() {
      _currentTheme = newTheme;
    });
  }

  @override
  Widget build(BuildContext context) {
    final ThemeData appTheme = _buildTheme(_currentTheme);

    return MaterialApp(
      title: 'A2UI - Agent Dashboard',
      theme: appTheme,
      home: _isEmbedMode
          ? EmbeddedCanvasPage(themeName: _currentTheme)
          : DashboardPage(
              themeName: _currentTheme,
              onThemeChanged: _switchTheme,
            ),
      debugShowCheckedModeBanner: false,
    );
  }

  ThemeData _buildTheme(String themeName) {
    Color bgPrimary;
    Color bgSecondary;
    Color accent;
    Color textPrimary;
    Color textSecondary;
    Color borderColor;

    switch (themeName.toLowerCase()) {
      case 'cyber':
        bgPrimary = const Color(0xFF050508);
        bgSecondary = const Color(0xFF0B0B14);
        accent = const Color(0xFFBD00FF);
        textPrimary = const Color(0xFFFFFFFF);
        textSecondary = const Color(0xFF00F0FF);
        borderColor = const Color(0x33FF007F);
        break;
      case 'glass':
        bgPrimary = const Color(0xFFE0E7FF);
        bgSecondary = const Color(0x73FFFFFF);
        accent = const Color(0xFF6366F1);
        textPrimary = const Color(0xFF1E1B4B);
        textSecondary = const Color(0xFF4F46E5);
        borderColor = const Color(0x52FFFFFF);
        break;
      case 'tactical':
        bgPrimary = const Color(0xFF121416);
        bgSecondary = const Color(0xFF1A1D20);
        accent = const Color(0xFFFF9800);
        textPrimary = const Color(0xFFE9ECEF);
        textSecondary = const Color(0xFFFFB700);
        borderColor = const Color(0xFF2B3035);
        break;
      case 'classic':
      default:
        bgPrimary = const Color(0xFFF8F8F8);
        bgSecondary = const Color(0xFFFFFFFF);
        accent = const Color(0xFFF97316);
        textPrimary = const Color(0xFF141414);
        textSecondary = const Color(0xFF52525B);
        borderColor = const Color(0xFFE5E7EB);
        break;
    }

    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: bgPrimary,
      cardColor: bgSecondary,
      colorScheme: ColorScheme.fromSeed(
        seedColor: accent,
        brightness: (themeName == 'cyber' || themeName == 'tactical') ? Brightness.dark : Brightness.light,
        primary: accent,
        surface: bgSecondary,
      ),
      textTheme: TextTheme(
        bodyLarge: TextStyle(color: textPrimary, fontFamily: themeName == 'cyber' || themeName == 'tactical' ? 'JetBrains Mono' : 'Inter'),
        bodyMedium: TextStyle(color: textSecondary, fontFamily: themeName == 'cyber' || themeName == 'tactical' ? 'JetBrains Mono' : 'Inter'),
        headlineMedium: TextStyle(color: textPrimary, fontWeight: FontWeight.bold),
      ),
      dividerColor: borderColor,
    );
  }
}

class DashboardPage extends StatefulWidget {
  final String themeName;
  final ValueChanged<String>? onThemeChanged;
  const DashboardPage({super.key, required this.themeName, this.onThemeChanged});

  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage> {
  int _selectedIndex = 0;
  StreamSubscription<html.MessageEvent>? _windowMessageSub;
  Map<String, dynamic>? _activeEnvelope;
  int _receivedSequence = 0;
  bool _isEnvelopeStreaming = false;
  String _streamActorId = 'none';
  String _activeProtocol = 'JSON-postMessage';

  @override
  void initState() {
    super.initState();
    _listenToA2UIEnvelopes();
  }

  void _listenToA2UIEnvelopes() {
    _windowMessageSub = html.window.onMessage.listen((html.MessageEvent event) {
      try {
        dynamic data = event.data;

        // 1. Check if FlatBuffer binary ArrayBuffer / ByteBuffer frame
        if (data is ByteBuffer || data is Uint8List || (data != null && data.toString().contains('ArrayBuffer'))) {
          Uint8List bytes;
          if (data is ByteBuffer) {
            bytes = data.asUint8List();
          } else if (data is Uint8List) {
            bytes = data;
          } else {
            bytes = Uint8List.view(data);
          }

          // Validate FlatBuffer Magic Header 'A2UI' (0x41, 0x32, 0x55, 0x49)
          if (bytes.length >= 16 && bytes[0] == 0x41 && bytes[1] == 0x32 && bytes[2] == 0x55 && bytes[3] == 0x49) {
            final ByteData byteData = ByteData.view(bytes.buffer, bytes.offsetInBytes, bytes.lengthInBytes);
            final int seq = byteData.getInt32(4, Endian.little);
            final String payloadJsonStr = utf8.decode(bytes.sublist(16));
            final dynamic jsonPayload = jsonDecode(payloadJsonStr);

            if (jsonPayload != null && jsonPayload is Map) {
              setState(() {
                _activeEnvelope = Map<String, dynamic>.from(jsonPayload);
                _streamActorId = jsonPayload['agentId'] ?? jsonPayload['sessionId'] ?? 'polecat-actor-01';
                _receivedSequence = seq;
                _isEnvelopeStreaming = true;
                _activeProtocol = 'FlatBuffer-Binary';
              });
              return;
            }
          }
        }

        // 2. Standard JSON Envelope postMessage fallback
        if (data is String) {
          data = jsonDecode(data);
        }
        if (data != null && data['type'] == 'AETHER_A2UI_ENVELOPE') {
          final envelope = data['envelope'];
          final actorId = data['actorId'] ?? envelope?['agentId'] ?? 'polecat-actor-01';
          if (envelope != null && envelope is Map) {
            setState(() {
              _activeEnvelope = Map<String, dynamic>.from(envelope);
              _streamActorId = actorId;
              _receivedSequence = envelope['sequenceNumber'] ?? envelope['sequence_number'] ?? (_receivedSequence + 1);
              _isEnvelopeStreaming = true;
              _activeProtocol = 'JSON-postMessage';
            });
          }
        }
      } catch (err) {
        // Ignore non-compatible postMessage frames
      }
    });
  }

  @override
  void dispose() {
    _windowMessageSub?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final List<Widget> pages = [
      AetherChatPage(themeName: widget.themeName),
      HermesSessionsPage(themeName: widget.themeName),
      ClusterTelemetryPage(themeName: widget.themeName),
    ];

    final isDark = widget.themeName == 'cyber' || widget.themeName == 'tactical';

    return Scaffold(
      body: Column(
        children: [
          Expanded(
            child: Row(
              children: [
                // Sidebar
                NavigationRail(
                  selectedIndex: _selectedIndex,
                  backgroundColor: Theme.of(context).cardColor,
                  onDestinationSelected: (int index) {
                    setState(() {
                      _selectedIndex = index;
                    });
                  },
                  labelType: NavigationRailLabelType.all,
                  indicatorColor: Theme.of(context).colorScheme.primary.withOpacity(0.2),
                  selectedIconTheme: IconThemeData(color: Theme.of(context).colorScheme.primary),
                  unselectedIconTheme: IconThemeData(color: isDark ? Colors.white60 : Colors.black54),
                  destinations: const [
                    NavigationRailDestination(
                      icon: Icon(Icons.chat_bubble_outline),
                      selectedIcon: Icon(Icons.chat_bubble),
                      label: Text('Aether Chat'),
                    ),
                    NavigationRailDestination(
                      icon: Icon(Icons.auto_awesome_outlined),
                      selectedIcon: Icon(Icons.auto_awesome),
                      label: Text('Hermes Agent'),
                    ),
                    NavigationRailDestination(
                      icon: Icon(Icons.dns_outlined),
                      selectedIcon: Icon(Icons.dns),
                      label: Text('Telemetry'),
                    ),
                  ],
                ),
                const VerticalDivider(thickness: 1, width: 1),
                // Main Content
                Expanded(
                  child: pages[_selectedIndex],
                )
              ],
            ),
          ),

          // Live A2UI PostMessage Dynamic Envelope Telemetry Bar
          if (_isEnvelopeStreaming && _activeEnvelope != null)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              color: isDark ? const Color(0xFF0F172A) : const Color(0xFF1E293B),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.bolt, size: 14, color: Color(0xFF10B981)),
                      const SizedBox(width: 8),
                      Text(
                        'A2UI ENVELOPE STREAM :: SEQ #$_receivedSequence',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 11,
                          fontWeight: FontWeight.bold,
                          fontFamily: 'JetBrains Mono',
                        ),
                      ),
                      const SizedBox(width: 12),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(
                          color: const Color(0xFF3B82F6).withOpacity(0.2),
                          borderRadius: BorderRadius.circular(4),
                          border: Border.all(color: const Color(0xFF3B82F6).withOpacity(0.4)),
                        ),
                        child: Text(
                          'ACTOR: $_streamActorId',
                          style: const TextStyle(
                            color: Color(0xFF60A5FA),
                            fontSize: 9,
                            fontWeight: FontWeight.bold,
                            fontFamily: 'JetBrains Mono',
                          ),
                        ),
                      ),
                    ],
                  ),
                  Row(
                    children: [
                      Text(
                        'PATCHES: ${(_activeEnvelope!['patches'] as List?)?.length ?? 0}',
                        style: const TextStyle(
                          color: Color(0xFFFBBF24),
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          fontFamily: 'JetBrains Mono',
                        ),
                      ),
                      const SizedBox(width: 12),
                      Text(
                        '$_activeProtocol OK',
                        style: const TextStyle(
                          color: Color(0xFF34D399),
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          fontFamily: 'JetBrains Mono',
                        ),
                      ),
                    ],
                  )
                ],
              ),
            ),
        ],
      ),
    );
  }
}

// ─── EMBEDDED CANVAS PAGE (embed=true) ───────────────────────────────────────
class EmbeddedCanvasPage extends StatefulWidget {
  final String themeName;
  const EmbeddedCanvasPage({super.key, required this.themeName});

  @override
  State<EmbeddedCanvasPage> createState() => _EmbeddedCanvasPageState();
}

class _EmbeddedCanvasPageState extends State<EmbeddedCanvasPage> {
  StreamSubscription<html.MessageEvent>? _windowMessageSub;
  String _activeViewMode = 'patches'; // 'patches' vs 'protocol'
  Map<String, dynamic>? _activeEnvelope;
  final List<Map<String, dynamic>> _envelopeHistory = [];
  int _receivedSequence = 0;
  bool _isEnvelopeStreaming = false;
  String _streamActorId = 'none';
  String _activeProtocol = 'JSON-postMessage';

  // Local widget dynamic patch state storage
  final Map<String, Map<String, dynamic>> _widgets = {
    'root-telemetry': {
      'nodeId': 'root-telemetry',
      'componentType': 'COMPONENT_TYPE_METRIC_GAUGE',
      'title': 'Substrate Actor Cluster Telemetry',
      'properties': {
        'status': 'HEALTHY',
        'mode': 'gRPC-Web/SSE',
        'throughput': '60 FPS',
      },
    },
    'actor-inspector': {
      'nodeId': 'actor-inspector',
      'componentType': 'COMPONENT_TYPE_ACTOR_INSPECTOR',
      'title': 'Active gVisor Execution Sandbox',
      'properties': {
        'actorId': 'polecat-actor-01',
        'isolation': 'gVisor runsc',
        'zswapPool': '128MB',
      },
    },
  };

  @override
  void initState() {
    super.initState();
    _listenToA2UIEnvelopes();
  }

  void _applyJsonPatches(List? patches) {
    if (patches == null) return;
    setState(() {
      for (var patch in patches) {
        if (patch is Map) {
          final op = patch['op'];
          final node = patch['node'];
          if ((op == 'OP_UPSERT' || op == 'add' || op == 'replace') && node is Map) {
            final nodeId = node['nodeId'];
            if (nodeId != null) {
              _widgets[nodeId.toString()] = Map<String, dynamic>.from(node);
            }
          } else if ((op == 'OP_DELETE' || op == 'remove') && node is Map) {
            final nodeId = node['nodeId'];
            if (nodeId != null) {
              _widgets.remove(nodeId.toString());
            }
          }
        }
      }
    });
  }

  void _listenToA2UIEnvelopes() {
    _windowMessageSub = html.window.onMessage.listen((html.MessageEvent event) {
      try {
        dynamic data = event.data;

        // 1. Check if FlatBuffer binary ArrayBuffer / ByteBuffer frame
        if (data is ByteBuffer || data is Uint8List || (data != null && data.toString().contains('ArrayBuffer'))) {
          Uint8List bytes;
          if (data is ByteBuffer) {
            bytes = data.asUint8List();
          } else if (data is Uint8List) {
            bytes = data;
          } else {
            bytes = Uint8List.view(data);
          }

          if (bytes.length >= 16 && bytes[0] == 0x41 && bytes[1] == 0x32 && bytes[2] == 0x55 && bytes[3] == 0x49) {
            final ByteData byteData = ByteData.view(bytes.buffer, bytes.offsetInBytes, bytes.lengthInBytes);
            final int seq = byteData.getInt32(4, Endian.little);
            final String payloadJsonStr = utf8.decode(bytes.sublist(16));
            final dynamic jsonPayload = jsonDecode(payloadJsonStr);

            if (jsonPayload != null && jsonPayload is Map) {
              final envMap = Map<String, dynamic>.from(jsonPayload);
              setState(() {
                _activeEnvelope = envMap;
                _streamActorId = jsonPayload['agentId'] ?? jsonPayload['sessionId'] ?? 'polecat-actor-01';
                _receivedSequence = seq;
                _isEnvelopeStreaming = true;
                _activeProtocol = 'FlatBuffer-Binary';
                _envelopeHistory.insert(0, {
                  'seq': seq,
                  'actor': _streamActorId,
                  'protocol': 'FlatBuffer-Binary',
                  'time': DateTime.now(),
                  'envelope': envMap,
                });
                if (_envelopeHistory.length > 50) _envelopeHistory.removeLast();
              });
              _applyJsonPatches(jsonPayload['patches']);
              return;
            }
          }
        }

        // 2. Standard JSON Envelope postMessage fallback
        if (data is String) {
          data = jsonDecode(data);
        }
        if (data != null && data['type'] == 'AETHER_A2UI_ENVELOPE') {
          final envelope = data['envelope'];
          final actorId = data['actorId'] ?? envelope?['agentId'] ?? 'polecat-actor-01';
          if (envelope != null && envelope is Map) {
            final envMap = Map<String, dynamic>.from(envelope);
            final seq = envelope['sequenceNumber'] ?? envelope['sequence_number'] ?? (_receivedSequence + 1);
            setState(() {
              _activeEnvelope = envMap;
              _streamActorId = actorId;
              _receivedSequence = seq;
              _isEnvelopeStreaming = true;
              _activeProtocol = 'JSON-postMessage';
              _envelopeHistory.insert(0, {
                'seq': seq,
                'actor': _streamActorId,
                'protocol': 'JSON-postMessage',
                'time': DateTime.now(),
                'envelope': envMap,
              });
              if (_envelopeHistory.length > 50) _envelopeHistory.removeLast();
            });
            _applyJsonPatches(envelope['patches']);
          }
        }
      } catch (err) {
        // Ignore incompatible frame
      }
    });
  }

  @override
  void dispose() {
    _windowMessageSub?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = widget.themeName == 'cyber' || widget.themeName == 'tactical';
    final primaryColor = Theme.of(context).colorScheme.primary;

    return Scaffold(
      body: Column(
        children: [
          // Header Bar for Mode Selection inside Embed
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            color: Theme.of(context).cardColor,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Icon(Icons.widgets, size: 16, color: primaryColor),
                    const SizedBox(width: 8),
                    Text(
                      'EMBEDDED A2UI CANVAS',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        fontFamily: 'JetBrains Mono',
                        color: isDark ? Colors.white : Colors.black87,
                      ),
                    ),
                  ],
                ),
                // Mode Switcher Buttons
                Row(
                  children: [
                    ElevatedButton.icon(
                      onPressed: () => setState(() => _activeViewMode = 'patches'),
                      icon: const Icon(Icons.dashboard_outlined, size: 14),
                      label: const Text('Dynamic Canvas', style: TextStyle(fontSize: 11, fontFamily: 'JetBrains Mono')),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: _activeViewMode == 'patches' ? primaryColor : Colors.transparent,
                        foregroundColor: _activeViewMode == 'patches' ? Colors.white : (isDark ? Colors.white70 : Colors.black87),
                        elevation: 0,
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                      ),
                    ),
                    const SizedBox(width: 8),
                    ElevatedButton.icon(
                      onPressed: () => setState(() => _activeViewMode = 'protocol'),
                      icon: const Icon(Icons.alt_route, size: 14),
                      label: const Text('Protocol Stream', style: TextStyle(fontSize: 11, fontFamily: 'JetBrains Mono')),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: _activeViewMode == 'protocol' ? primaryColor : Colors.transparent,
                        foregroundColor: _activeViewMode == 'protocol' ? Colors.white : (isDark ? Colors.white70 : Colors.black87),
                        elevation: 0,
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const Divider(height: 1),
          // Embedded Content View
          Expanded(
            child: _activeViewMode == 'patches'
                ? _buildDynamicWidgetsGrid(isDark, primaryColor)
                : _buildProtocolStreamTimeline(isDark, primaryColor),
          ),
        ],
      ),
    );
  }

  Widget _buildDynamicWidgetsGrid(bool isDark, Color primaryColor) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'LIVE REACTIVE VDOM WIDGETS (${_widgets.length})',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1,
                  color: isDark ? Colors.white70 : Colors.black54,
                  fontFamily: 'JetBrains Mono',
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: const Color(0xFF10B981).withOpacity(0.15),
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: const Color(0xFF10B981).withOpacity(0.3)),
                ),
                child: Text(
                  'PROTOCOL: $_activeProtocol',
                  style: const TextStyle(fontSize: 9, color: Color(0xFF34D399), fontWeight: FontWeight.bold, fontFamily: 'JetBrains Mono'),
                ),
              )
            ],
          ),
          const SizedBox(height: 12),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 2.2,
            ),
            itemCount: _widgets.length,
            itemBuilder: (context, idx) {
              final widgetMap = _widgets.values.elementAt(idx);
              final props = widgetMap['properties'] as Map?;

              return Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Theme.of(context).cardColor,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Theme.of(context).dividerColor),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            widgetMap['title'] ?? widgetMap['nodeId'] ?? 'Widget Node',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                              color: isDark ? Colors.white : Colors.black87,
                            ),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: primaryColor.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text(
                            widgetMap['componentType'] ?? 'COMPONENT',
                            style: TextStyle(fontSize: 8, color: primaryColor, fontWeight: FontWeight.bold, fontFamily: 'JetBrains Mono'),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    if (props != null)
                      ...props.entries.map((e) => Padding(
                            padding: const EdgeInsets.only(bottom: 2),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  e.key.toString().toUpperCase(),
                                  style: TextStyle(fontSize: 9, color: isDark ? Colors.white60 : Colors.black54, fontFamily: 'JetBrains Mono'),
                                ),
                                Text(
                                  e.value.toString(),
                                  style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: isDark ? Colors.white : Colors.black87, fontFamily: 'JetBrains Mono'),
                                ),
                              ],
                            ),
                          )),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildProtocolStreamTimeline(bool isDark, Color primaryColor) {
    return _envelopeHistory.isEmpty
        ? const Center(child: Text('Waiting for live protocol envelopes...', style: TextStyle(fontSize: 12, fontFamily: 'JetBrains Mono')))
        : ListView.separated(
            padding: const EdgeInsets.all(16),
            itemCount: _envelopeHistory.length,
            separatorBuilder: (_, __) => const SizedBox(height: 8),
            itemBuilder: (context, idx) {
              final item = _envelopeHistory[idx];
              final env = item['envelope'] as Map?;
              final patches = env?['patches'] as List?;

              return Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Theme.of(context).cardColor,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Theme.of(context).dividerColor),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'FRAME #${item['seq']}  ::  ${item['protocol']}',
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.bold,
                            fontFamily: 'JetBrains Mono',
                            color: primaryColor,
                          ),
                        ),
                        Text(
                          (item['time'] as DateTime).toLocal().toString().split(' ')[1].substring(0, 8),
                          style: TextStyle(fontSize: 10, color: isDark ? Colors.white54 : Colors.black45, fontFamily: 'JetBrains Mono'),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'ACTOR: ${item['actor']} | PATCHES: ${patches?.length ?? 0}',
                      style: TextStyle(fontSize: 10, color: isDark ? Colors.white70 : Colors.black87, fontFamily: 'JetBrains Mono'),
                    ),
                    if (patches != null && patches.isNotEmpty) ...[
                      const SizedBox(height: 6),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(8),
                        color: isDark ? const Color(0xFF090D16) : const Color(0xFFF1F5F9),
                        child: Text(
                          jsonEncode(patches),
                          maxLines: 4,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontSize: 9, fontFamily: 'JetBrains Mono', color: Color(0xFF38BDF8)),
                        ),
                      )
                    ]
                  ],
                ),
              );
            },
          );
  }
}

// ─── AETHER CHAT PAGE ────────────────────────────────────────────────────────
class AetherChatPage extends StatefulWidget {
  final String themeName;
  const AetherChatPage({super.key, required this.themeName});

  @override
  State<AetherChatPage> createState() => _AetherChatPageState();
}

class _AetherChatPageState extends State<AetherChatPage> {
  final List<Map<String, dynamic>> _messages = [
    {
      'role': 'agent',
      'content': 'Aether Core Agent initialized via A2UI. Ask me anything about cluster topology or multicloud resources.',
      'time': DateTime.now()
    }
  ];
  final TextEditingController _inputController = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  bool _isLoading = false;
  String _selectedModel = 'gemini-3.5-flash';
  String? _lastInteractionId;

  Future<void> _sendMessage() async {
    final text = _inputController.text.trim();
    if (text.isEmpty || _isLoading) return;

    setState(() {
      _messages.add({
        'role': 'user',
        'content': text,
        'time': DateTime.now(),
      });
      _isLoading = true;
    });
    _inputController.clear();
    _scrollToBottom();

    try {
      final res = await http.post(
        Uri.parse('/api/agent/chat'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'message': text,
          'model': _selectedModel,
          'previousInteractionId': _lastInteractionId,
        }),
      );

      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        setState(() {
          _lastInteractionId = data['interactionId'];
          _messages.add({
            'role': 'agent',
            'content': data['reply'] ?? 'Empty response.',
            'time': DateTime.now(),
          });
        });
      } else {
        throw Exception('Status ${res.statusCode}');
      }
    } catch (e) {
      setState(() {
        _messages.add({
          'role': 'agent',
          'content': 'Gateway Error: Failed to contact Aether agent backend.',
          'time': DateTime.now(),
        });
      });
    } finally {
      setState(() {
        _isLoading = false;
      });
      _scrollToBottom();
    }
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final isDark = widget.themeName == 'cyber' || widget.themeName == 'tactical';
    final primaryColor = Theme.of(context).colorScheme.primary;

    return Column(
      children: [
        // Header with Model Selector
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
          color: Theme.of(context).cardColor,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'AETHER_CORE_AGENT',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 16,
                      color: isDark ? Colors.white : Colors.black87,
                      fontFamily: isDark ? 'JetBrains Mono' : 'Inter',
                    ),
                  ),
                  Row(
                    children: [
                      Container(
                        width: 8,
                        height: 8,
                        decoration: const BoxDecoration(
                          color: Color(0xFF10B981),
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 6),
                      Text(
                        'A2UI FLUTTER LINKED',
                        style: TextStyle(
                          fontSize: 10,
                          color: Theme.of(context).textTheme.bodyMedium?.color,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  )
                ],
              ),
              DropdownButton<String>(
                value: _selectedModel,
                dropdownColor: Theme.of(context).cardColor,
                onChanged: (String? val) {
                  if (val != null) {
                    setState(() {
                      _selectedModel = val;
                      _lastInteractionId = null; // start fresh interaction
                    });
                  }
                },
                items: [
                  'gemini-3.5-flash',
                  'gemini-3.5-pro',
                  'gemini-2.5-flash',
                  'gemini-2.5-pro'
                ].map((m) {
                  return DropdownMenuItem<String>(
                    value: m,
                    child: Text(
                      m.toUpperCase(),
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.bold,
                        fontFamily: 'JetBrains Mono',
                        color: isDark ? Colors.white70 : Colors.black87,
                      ),
                    ),
                  );
                }).toList(),
              ),
            ],
          ),
        ),
        const Divider(height: 1),
        // Messages List
        Expanded(
          child: ListView.builder(
            controller: _scrollController,
            padding: const EdgeInsets.all(24),
            itemCount: _messages.length + (_isLoading ? 1 : 0),
            itemBuilder: (context, index) {
              if (index == _messages.length) {
                return _buildLoadingBubble();
              }
              final msg = _messages[index];
              return _buildMessageBubble(msg);
            },
          ),
        ),
        const Divider(height: 1),
        // Input Area
        Container(
          padding: const EdgeInsets.all(16),
          color: Theme.of(context).cardColor,
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _inputController,
                  onSubmitted: (_) => _sendMessage(),
                  style: TextStyle(
                    fontSize: 13,
                    color: isDark ? Colors.white : Colors.black87,
                  ),
                  decoration: InputDecoration(
                    hintText: 'Execute commands or prompt Aether Core...',
                    hintStyle: const TextStyle(fontSize: 13, color: Colors.grey),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide: BorderSide(color: Theme.of(context).dividerColor),
                    ),
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              IconButton(
                onPressed: _sendMessage,
                icon: const Icon(Icons.send),
                color: primaryColor,
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildMessageBubble(Map<String, dynamic> msg) {
    final isUser = msg['role'] == 'user';
    final themeName = widget.themeName;
    final isDark = themeName == 'cyber' || themeName == 'tactical';
    final primaryColor = Theme.of(context).colorScheme.primary;

    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Row(
        mainAxisAlignment: isUser ? MainAxisAlignment.end : MainAxisAlignment.start,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (!isUser) ...[
            CircleAvatar(
              radius: 16,
              backgroundColor: primaryColor.withOpacity(0.1),
              child: Icon(Icons.android, size: 16, color: primaryColor),
            ),
            const SizedBox(width: 12),
          ],
          Flexible(
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: isUser
                    ? primaryColor
                    : (isDark ? const Color(0xFF131326) : const Color(0xFFF1F1F1)),
                borderRadius: BorderRadius.circular(12),
                border: isUser ? null : Border.all(color: Theme.of(context).dividerColor),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    msg['content'],
                    style: TextStyle(
                      fontSize: 13,
                      color: isUser ? Colors.white : (isDark ? Colors.white70 : Colors.black87),
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    (msg['time'] as DateTime).toLocal().toString().split(' ')[1].substring(0, 5),
                    style: TextStyle(
                      fontSize: 9,
                      color: isUser ? Colors.white70 : Colors.grey,
                      fontFamily: 'JetBrains Mono',
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (isUser) ...[
            const SizedBox(width: 12),
            CircleAvatar(
              radius: 16,
              backgroundColor: primaryColor,
              child: const Icon(Icons.person, size: 16, color: Colors.white),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildLoadingBubble() {
    final primaryColor = Theme.of(context).colorScheme.primary;
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Row(
        children: [
          CircleAvatar(
            radius: 16,
            backgroundColor: primaryColor.withOpacity(0.1),
            child: Icon(Icons.android, size: 16, color: primaryColor),
          ),
          const SizedBox(width: 12),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: widget.themeName == 'cyber' || widget.themeName == 'tactical'
                  ? const Color(0xFF131326)
                  : const Color(0xFFF1F1F1),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Theme.of(context).dividerColor),
            ),
            child: const SizedBox(
              width: 16,
              height: 16,
              child: CircularProgressIndicator(strokeWidth: 2),
            ),
          ),
        ],
      ),
    );
  }
}

// ─── HERMES SESSIONS PAGE ───────────────────────────────────────────────────
class HermesSessionsPage extends StatefulWidget {
  final String themeName;
  const HermesSessionsPage({super.key, required this.themeName});

  @override
  State<HermesSessionsPage> createState() => _HermesSessionsPageState();
}

class _HermesSessionsPageState extends State<HermesSessionsPage> {
  List<dynamic> _sessions = [];
  bool _isLoading = true;
  String? _error;
  String? _selectedSessionId;
  List<dynamic> _messages = [];
  bool _loadingMessages = false;

  Future<void> _fetchSessions() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final res = await http.get(Uri.parse('/api/hermes/sessions'));
      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        setState(() {
          _sessions = data['sessions'] ?? [];
        });
      } else if (res.statusCode == 401 || res.statusCode == 403) {
        setState(() {
          _error = 'auth_required';
        });
      } else {
        throw Exception('Status ${res.statusCode}');
      }
    } catch (e) {
      setState(() {
        _error = 'Hermes WebUI is currently unreachable.';
      });
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _fetchMessages(String sessionId) async {
    setState(() {
      _loadingMessages = true;
      _selectedSessionId = sessionId;
      _messages = [];
    });

    try {
      final res = await http.get(Uri.parse('/api/hermes/session/$sessionId/messages?limit=50'));
      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        setState(() {
          _messages = data['messages'] ?? [];
        });
      } else {
        throw Exception('Status ${res.statusCode}');
      }
    } catch (e) {
      // Failed to load messages
    } finally {
      setState(() {
        _loadingMessages = false;
      });
    }
  }

  @override
  void initState() {
    super.initState();
    _fetchSessions();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = widget.themeName == 'cyber' || widget.themeName == 'tactical';
    final primaryColor = Theme.of(context).colorScheme.primary;

    return Row(
      children: [
        // Left Column: Sessions List
        Container(
          width: 320,
          color: Theme.of(context).cardColor,
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'HERMES SESSIONS',
                      style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, letterSpacing: 1),
                    ),
                    IconButton(
                      onPressed: _fetchSessions,
                      icon: const Icon(Icons.refresh, size: 16),
                    )
                  ],
                ),
              ),
              const Divider(height: 1),
              Expanded(
                child: _isLoading
                    ? const Center(child: CircularProgressIndicator())
                    : _error == 'auth_required'
                        ? _buildAuthBlock()
                        : _error != null
                            ? _buildErrorBlock()
                            : _sessions.isEmpty
                                ? const Center(child: Text('No sessions found.', style: TextStyle(fontSize: 12)))
                                : ListView.separated(
                                    itemCount: _sessions.length,
                                    separatorBuilder: (_, __) => const Divider(height: 1),
                                    itemBuilder: (context, idx) {
                                      final s = _sessions[idx];
                                      final isSel = _selectedSessionId == s['session_id'];
                                      return ListTile(
                                        title: Text(
                                          s['title'] ?? 'Untitled Session',
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: TextStyle(
                                            fontSize: 12,
                                            fontWeight: isSel ? FontWeight.bold : FontWeight.normal,
                                            color: isSel ? primaryColor : (isDark ? Colors.white : Colors.black87),
                                          ),
                                        ),
                                        subtitle: Text(
                                          s['model'].split('/').last,
                                          style: const TextStyle(fontSize: 10, fontFamily: 'JetBrains Mono'),
                                        ),
                                        selected: isSel,
                                        onTap: () => _fetchMessages(s['session_id']),
                                      );
                                    },
                                  ),
              )
            ],
          ),
        ),
        const VerticalDivider(width: 1, thickness: 1),
        // Right Column: Message History
        Expanded(
          child: Column(
            children: [
              // Header
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
                color: Theme.of(context).cardColor,
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'SESSION TRANSCRIPT',
                      style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, letterSpacing: 1),
                    ),
                    ElevatedButton.icon(
                      onPressed: () {
                        html.window.open('https://sweetsixty6.gannet-justitia.ts.net/hermes', '_blank');
                      },
                      icon: const Icon(Icons.terminal, size: 14),
                      label: const Text('LAUNCH TERMINAL'),
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                        textStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold),
                      ),
                    )
                  ],
                ),
              ),
              const Divider(height: 1),
              Expanded(
                child: _selectedSessionId == null
                    ? const Center(child: Text('Select a session from the list to view history.'))
                    : _loadingMessages
                        ? const Center(child: CircularProgressIndicator())
                        : _messages.isEmpty
                            ? const Center(child: Text('Empty session transcript.'))
                            : ListView.builder(
                                padding: const EdgeInsets.all(24),
                                itemCount: _messages.length,
                                itemBuilder: (context, idx) {
                                  final m = _messages[idx];
                                  final isUser = m['role'] == 'user';
                                  final isTool = m['role'] == 'tool';

                                  if (isTool) {
                                    return _buildToolCallBlock(m['content']);
                                  }

                                  return Padding(
                                    padding: const EdgeInsets.only(bottom: 16),
                                    child: Row(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        CircleAvatar(
                                          radius: 12,
                                          backgroundColor: isUser ? Colors.blue.shade100 : primaryColor.withOpacity(0.1),
                                          child: Icon(
                                            isUser ? Icons.person : Icons.auto_awesome,
                                            size: 12,
                                            color: isUser ? Colors.blue.shade700 : primaryColor,
                                          ),
                                        ),
                                        const SizedBox(width: 12),
                                        Expanded(
                                          child: Container(
                                            padding: const EdgeInsets.all(12),
                                            decoration: BoxDecoration(
                                              color: isDark ? const Color(0xFF131326) : const Color(0xFFF5F5F5),
                                              borderRadius: BorderRadius.circular(8),
                                              border: Border.all(color: Theme.of(context).dividerColor),
                                            ),
                                            child: Text(
                                              m['content'],
                                              style: TextStyle(
                                                fontSize: 12,
                                                color: isDark ? Colors.white70 : Colors.black87,
                                              ),
                                            ),
                                          ),
                                        )
                                      ],
                                    ),
                                  );
                                },
                              ),
              )
            ],
          ),
        )
      ],
    );
  }

  Widget _buildToolCallBlock(String content) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: ExpansionTile(
        title: const Text(
          'TOOL EXECUTION LOG',
          style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, fontFamily: 'JetBrains Mono', color: Colors.grey),
        ),
        leading: const Icon(Icons.build, size: 14, color: Colors.grey),
        childrenPadding: const EdgeInsets.all(12),
        expandedAlignment: Alignment.topLeft,
        children: [
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            color: Colors.black87,
            child: Text(
              content,
              style: const TextStyle(
                fontSize: 10,
                fontFamily: 'JetBrains Mono',
                color: Colors.greenAccent,
              ),
            ),
          )
        ],
      ),
    );
  }

  Widget _buildAuthBlock() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.lock_outline, size: 36, color: Colors.grey),
            const SizedBox(height: 12),
            const Text(
              'Authentication Required',
              style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 6),
            const Text(
              'Please open the Hermes dashboard in another tab to authenticate.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 11, color: Colors.grey),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () {
                html.window.open('https://sweetsixty6.gannet-justitia.ts.net/hermes', '_blank');
              },
              child: const Text('Authenticate now'),
            )
          ],
        ),
      ),
    );
  }

  Widget _buildErrorBlock() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 36, color: Colors.grey),
            const SizedBox(height: 12),
            Text(
              _error ?? 'An error occurred',
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 11, color: Colors.grey),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _fetchSessions,
              child: const Text('Retry'),
            )
          ],
        ),
      ),
    );
  }
}

// ─── CLUSTER TELEMETRY PAGE ────────────────────────────────────────────────
class ClusterTelemetryPage extends StatefulWidget {
  final String themeName;
  const ClusterTelemetryPage({super.key, required this.themeName});

  @override
  State<ClusterTelemetryPage> createState() => _ClusterTelemetryPageState();
}

class _ClusterTelemetryPageState extends State<ClusterTelemetryPage> {
  List<dynamic> _nodes = [];
  Map<String, dynamic> _telemetry = {};
  bool _isLoading = true;
  String? _error;

  Future<void> _fetchStatus() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final resNodes = await http.get(Uri.parse('/api/tower/nodes'));
      if (resNodes.statusCode == 200) {
        final data = jsonDecode(resNodes.body);
        _nodes = Array.isArray(data) ? data : [];
      }

      final resTelem = await http.get(Uri.parse('/api/tower/status'));
      if (resTelem.statusCode == 200) {
        final data = jsonDecode(resTelem.body);
        final Map<String, dynamic> telemMap = {};
        if (data is List) {
          for (var item in data) {
            telemMap[item['id']] = item;
          }
        }
        setState(() {
          _telemetry = telemMap;
        });
      }
    } catch (e) {
      setState(() {
        _error = 'Control Tower telemetry is offline.';
      });
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _runNodeAction(String nodeId, String action) async {
    final confirmed = html.window.confirm('Trigger "$action" on node "$nodeId"?');
    if (!confirmed) return;

    try {
      final res = await http.post(Uri.parse('/api/tower/action/$nodeId/$action'));
      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        if (data['success'] == true) {
          html.window.alert('Action triggered: ${data['stdout'] ?? 'Success'}');
        } else {
          html.window.alert('Error: ${data['stderr'] ?? 'Execution failed'}');
        }
        _fetchStatus();
      }
    } catch (e) {
      html.window.alert('Network error triggering action: $e');
    }
  }

  @override
  void initState() {
    super.initState();
    _fetchStatus();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = widget.themeName == 'cyber' || widget.themeName == 'tactical';
    final primaryColor = Theme.of(context).colorScheme.primary;

    return Column(
      children: [
        // Header
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
          color: Theme.of(context).cardColor,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'CLUSTER HARDWARE TELEMETRY',
                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, letterSpacing: 1),
              ),
              IconButton(
                onPressed: _fetchStatus,
                icon: const Icon(Icons.refresh),
                color: primaryColor,
              )
            ],
          ),
        ),
        const Divider(height: 1),
        Expanded(
          child: _isLoading
              ? const Center(child: CircularProgressIndicator())
              : _error != null
                  ? Center(child: Text(_error!))
                  : _nodes.isEmpty
                      ? const Center(child: Text('No registered nodes.'))
                      : GridView.builder(
                          padding: const EdgeInsets.all(24),
                          gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                            maxCrossAxisExtent: 450,
                            crossAxisSpacing: 20,
                            mainAxisSpacing: 20,
                            childAspectRatio: 1.55,
                          ),
                          itemCount: _nodes.length,
                          itemBuilder: (context, idx) {
                            final node = _nodes[idx];
                            final telem = _telemetry[node['id']];
                            final isOnline = telem != null && telem['status'] == 'online';

                            return _buildNodeCard(node, telem, isOnline, isDark, primaryColor);
                          },
                        ),
        )
      ],
    );
  }

  Widget _buildNodeCard(dynamic node, dynamic telem, bool isOnline, bool isDark, Color primaryColor) {
    final double memPct = telem != null ? (telem['mem_used'] / telem['mem_total']) : 0.0;
    final double diskPct = telem != null ? (telem['disk_used'] / telem['disk_total']) : 0.0;

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(
          color: isOnline ? A2UIColors.emerald.withOpacity(0.3) : Colors.red.withOpacity(0.3),
          width: 1.5,
        ),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Title & status indicator
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Icon(
                      Icons.dns,
                      size: 16,
                      color: isOnline ? A2UIColors.emerald : Colors.red,
                    ),
                    const SizedBox(width: 8),
                    Text(
                      node['name'],
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, fontFamily: 'JetBrains Mono'),
                    ),
                  ],
                ),
                Row(
                  children: [
                    Container(
                      width: 6,
                      height: 6,
                      decoration: BoxDecoration(
                        color: isOnline ? A2UIColors.emerald : Colors.red,
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 6),
                    Text(
                      isOnline ? 'ONLINE' : 'OFFLINE',
                      style: const TextStyle(fontSize: 8, fontWeight: FontWeight.bold, letterSpacing: 1),
                    )
                  ],
                )
              ],
            ),
            const SizedBox(height: 8),
            // Metrics (if online)
            if (isOnline && telem != null) ...[
              Text(
                'IP: ${telem['connected_ip']} | UP: ${Math.round(telem['uptime'] / 3600)} hrs',
                style: const TextStyle(fontSize: 10, color: Colors.grey, fontFamily: 'JetBrains Mono'),
              ),
              const SizedBox(height: 10),
              // Temperatures and Load
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.thermostat, size: 14, color: Colors.grey),
                      const SizedBox(width: 4),
                      Text(
                        '${telem['temp']}°C',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: double.parse(telem['temp']) >= 75 ? Colors.red : Colors.green,
                        ),
                      ),
                    ],
                  ),
                  Row(
                    children: [
                      const Icon(Icons.memory, size: 14, color: Colors.grey),
                      const SizedBox(width: 4),
                      Text(
                        'LOAD: ${telem['load'].split(' ')[0]}',
                        style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, fontFamily: 'JetBrains Mono'),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 12),
              // RAM progress bar
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('RAM', style: TextStyle(fontSize: 9, color: Colors.grey)),
                      Text(
                        '${telem['mem_used']}M / ${telem['mem_total']}M',
                        style: const TextStyle(fontSize: 9, fontFamily: 'JetBrains Mono'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(4),
                    child: LinearProgressIndicator(
                      value: memPct,
                      minHeight: 4,
                      backgroundColor: Colors.grey.shade300,
                      valueColor: AlwaysStoppedAnimation<Color>(
                        memPct > 0.85 ? Colors.red : (memPct > 0.70 ? Colors.amber : primaryColor),
                      ),
                    ),
                  )
                ],
              ),
              const Spacer(),
              // Control action buttons
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  TextButton(
                    onPressed: () => _runNodeAction(node['id'], 'restart-k3s'),
                    child: const Text('RESTART K3S', style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold)),
                  ),
                  const SizedBox(width: 8),
                  TextButton(
                    onPressed: () => _runNodeAction(node['id'], 'reboot'),
                    child: const Text('REBOOT', style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold)),
                  ),
                ],
              )
            ] else ...[
              const Spacer(),
              const Center(
                child: Text(
                  'Host unreachable via SSH.',
                  style: TextStyle(fontSize: 11, color: Colors.grey),
                ),
              ),
              const Spacer(),
            ]
          ],
        ),
      ),
    );
  }
}

// ─── UTILITY HELPERS ─────────────────────────────────────────────────────────
class Math {
  static double round(double val) {
    return val.roundToDouble();
  }
}

class A2UIColors {
  static const int emeraldValue = 0xFF10B981;
  static const Color emerald = Color(emeraldValue);
}

class Array {
  static bool isArray(dynamic val) {
    return val is List;
  }
}
