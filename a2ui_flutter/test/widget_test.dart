import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:a2ui_flutter/main.dart';

void main() {
  testWidgets('App loads correctly', (WidgetTester tester) async {
    await tester.pumpWidget(const A2UIApp());
    expect(find.text('A2UI Agent Dashboard'), findsOneWidget);
  });
}
