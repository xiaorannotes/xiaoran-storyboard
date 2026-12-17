import 'dart:async';

import 'common.dart';
import 'editor.dart';

class Viewer extends StatefulWidget {
  const Viewer({
    super.key,
    required this.shots,
    this.start = 0,
    this.autoplay = false,
  });
  final List<Json> shots;
  final int start;
  final bool autoplay;
  @override
  State<Viewer> createState() => _ViewerState();
}

class _ViewerState extends State<Viewer> {
  late int index = widget.start;
  late bool playing = widget.autoplay;
  late final controller = PageController(initialPage: index);
  Timer? timer;
  @override
  void initState() {
    super.initState();
    schedule();
  }

  void schedule() {
    timer?.cancel();
    if (!playing) return;
    final seconds = widget.shots[index]['durationSec'] as num;
    timer = Timer(Duration(milliseconds: (seconds * 1000).round()), () {
      if (index + 1 == widget.shots.length) {
        setState(() => playing = false);
      } else {
        controller.jumpToPage(index + 1);
      }
    });
  }

  @override
  void dispose() {
    timer?.cancel();
    controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: Colors.black,
    body: Stack(
      children: [
        PageView.builder(
          controller: controller,
          itemCount: widget.shots.length,
          onPageChanged: (i) {
            setState(() => index = i);
            schedule();
          },
          itemBuilder: (_, i) =>
              reference(widget.shots[i]['imageUrl'], fit: BoxFit.contain),
        ),
        SafeArea(
          child: Column(
            children: [
              Align(
                alignment: Alignment.topRight,
                child: IconButton.filled(
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.close),
                ),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.all(12),
                color: Colors.black54,
                child: Row(
                  children: [
                    IconButton(
                      color: Colors.white,
                      icon: Icon(playing ? Icons.pause : Icons.play_arrow),
                      onPressed: () {
                        setState(() => playing = !playing);
                        if (playing && index == widget.shots.length - 1) {
                          controller.jumpToPage(0);
                        }
                        schedule();
                      },
                    ),
                    Expanded(
                      child: Text(
                        '镜头${widget.shots[index]["shotNumber"]}   ${widget.shots[index]["visualContent"]}',
                        style: const TextStyle(color: Colors.white),
                        maxLines: 3,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    Text(
                      '${index + 1} / ${widget.shots.length}',
                      style: const TextStyle(color: Colors.white),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ],
    ),
  );
}
